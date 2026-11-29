import orderModel from "../models/orderModel.js";
import tiffinOrderModel from "../models/tiffinOrderModel.js";
import userModel from "../models/userModel.js";

const VOID_STATUSES = ["cancelled", "payment_failed"];
const round2 = (n) => Math.round((n || 0) * 100) / 100;

// Per-customer totals for one order collection
const totalsByUser = (model, phonePath) =>
    model.aggregate([
        { $sort: { createdAt: 1 } },
        {
            $group: {
                _id: "$userId",
                orders: { $sum: { $cond: [{ $in: ["$status", VOID_STATUSES] }, 0, 1] } },
                spent: { $sum: { $cond: [{ $in: ["$status", VOID_STATUSES] }, 0, "$amount"] } },
                cancelled: { $sum: { $cond: [{ $in: ["$status", VOID_STATUSES] }, 1, 0] } },
                firstOrderAt: { $first: "$createdAt" },
                lastOrderAt: { $last: "$createdAt" },
                lastPhone: { $last: phonePath },
                lastCity: { $last: "$address.city" },
            },
        },
    ]);

/**
 * GET /api/admin/customers  (admin)
 * Every registered customer with produce + tiffin order totals.
 * Spent/order counts exclude cancelled and payment-failed orders.
 */
export const getCustomers = async (req, res) => {
    try {
        const [users, produce, tiffins] = await Promise.all([
            userModel.find({}, { name: 1, email: 1, savedAddresses: 1 }).lean(),
            totalsByUser(orderModel, "$address.phone"),
            totalsByUser(tiffinOrderModel, "$contact.phone"),
        ]);
        const p = new Map(produce.map((r) => [String(r._id), r]));
        const t = new Map(tiffins.map((r) => [String(r._id), r]));

        const latest = (a, b) => (!a ? b : !b ? a : a > b ? a : b);
        const earliest = (a, b) => (!a ? b : !b ? a : a < b ? a : b);

        const customers = users.map((u) => {
            const id = String(u._id);
            const po = p.get(id) || {};
            const to = t.get(id) || {};
            const defaultAddr = (u.savedAddresses || []).find((a) => a.isDefault) || (u.savedAddresses || [])[0] || {};
            const lastOrderAt = latest(po.lastOrderAt, to.lastOrderAt) || null;
            // Phone/city from whichever order is newest, else the saved address
            const newestIsTiffin = to.lastOrderAt && (!po.lastOrderAt || to.lastOrderAt > po.lastOrderAt);
            const phone = (newestIsTiffin ? to.lastPhone || po.lastPhone : po.lastPhone || to.lastPhone) || defaultAddr.phone || "";
            const city = po.lastCity || to.lastCity || defaultAddr.city || "";
            const produceOrders = po.orders || 0;
            const tiffinOrders = to.orders || 0;
            const produceSpent = round2(po.spent);
            const tiffinSpent = round2(to.spent);
            return {
                _id: id,
                name: u.name || "",
                email: u.email || "",
                phone: String(phone || ""),
                city,
                joinedAt: u._id.getTimestamp(),
                produceOrders,
                tiffinOrders,
                totalOrders: produceOrders + tiffinOrders,
                produceSpent,
                tiffinSpent,
                totalSpent: round2(produceSpent + tiffinSpent),
                cancelledOrders: (po.cancelled || 0) + (to.cancelled || 0),
                firstOrderAt: earliest(po.firstOrderAt, to.firstOrderAt) || null,
                lastOrderAt,
            };
        });

        customers.sort((a, b) => b.totalSpent - a.totalSpent || new Date(b.joinedAt) - new Date(a.joinedAt));
        res.json({ success: true, data: customers });
    } catch (err) {
        console.error("getCustomers error", err);
        res.status(500).json({ success: false, message: "Could not load customers" });
    }
};
