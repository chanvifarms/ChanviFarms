import mongoose from "mongoose";
import orderModel from "../models/orderModel.js";
import tiffinOrderModel from "../models/tiffinOrderModel.js";
import userModel from "../models/userModel.js";

const DAY = 24 * 60 * 60 * 1000;
const IST_OFFSET = 330 * 60 * 1000; // UTC+5:30

// Orders that never count (no revenue, not "placed")
const VOID_STATUSES = ["cancelled", "payment_failed"];

// Per order type: which statuses are still in progress / finished
const SOURCES = {
    produce: {
        model: orderModel,
        active: ["pending", "awaiting_payment", "confirmed", "packing", "out-for-delivery"],
        completed: ["delivered"],
    },
    tiffins: {
        model: tiffinOrderModel,
        active: ["pending", "confirmed", "preparing", "ready", "out-for-delivery"],
        completed: ["delivered", "picked-up"],
    },
};

export const RANGES = {
    today: { label: "Today", days: 1 },
    "7d": { label: "Last 7 days", days: 7 },
    "30d": { label: "Last 30 days", days: 30 },
    all: { label: "All time", days: null },
};

// Start of the range in IST calendar days (today = since IST midnight)
export const rangeStart = (range, now = Date.now()) => {
    const days = RANGES[range]?.days;
    if (!days) return null;
    const startOfTodayIST = Math.floor((now + IST_OFFSET) / DAY) * DAY - IST_OFFSET;
    return new Date(startOfTodayIST - (days - 1) * DAY);
};

const round2 = (n) => Math.round((n || 0) * 100) / 100;

const summarise = async ({ model, active, completed }, start) => {
    const match = start ? { createdAt: { $gte: start } } : {};
    const [row] = await model.aggregate([
        { $match: match },
        {
            $group: {
                _id: null,
                totalRecords: { $sum: 1 },
                orders: { $sum: { $cond: [{ $in: ["$status", VOID_STATUSES] }, 0, 1] } },
                revenue: { $sum: { $cond: [{ $in: ["$status", VOID_STATUSES] }, 0, "$amount"] } },
                active: { $sum: { $cond: [{ $in: ["$status", active] }, 1, 0] } },
                completed: { $sum: { $cond: [{ $in: ["$status", completed] }, 1, 0] } },
                cancelled: { $sum: { $cond: [{ $in: ["$status", VOID_STATUSES] }, 1, 0] } },
                cod: { $sum: { $cond: [{ $and: [{ $eq: ["$payment.method", "COD"] }, { $not: { $in: ["$status", VOID_STATUSES] } }] }, 1, 0] } },
                online: { $sum: { $cond: [{ $and: [{ $eq: ["$payment.method", "Online"] }, { $not: { $in: ["$status", VOID_STATUSES] } }] }, 1, 0] } },
                pickup: { $sum: { $cond: [{ $and: [{ $eq: ["$fulfilment", "pickup"] }, { $not: { $in: ["$status", VOID_STATUSES] } }] }, 1, 0] } },
                delivery: { $sum: { $cond: [{ $and: [{ $eq: ["$fulfilment", "delivery"] }, { $not: { $in: ["$status", VOID_STATUSES] } }] }, 1, 0] } },
                customers: { $addToSet: { $cond: [{ $in: ["$status", VOID_STATUSES] }, "$$REMOVE", "$userId"] } },
            },
        },
    ]);
    const r = row || {};
    const orders = r.orders || 0;
    const revenue = round2(r.revenue);
    return {
        revenue,
        orders,
        avgOrderValue: orders ? round2(revenue / orders) : 0,
        active: r.active || 0,
        completed: r.completed || 0,
        cancelled: r.cancelled || 0,
        payment: { cod: r.cod || 0, online: r.online || 0 },
        fulfilment: { pickup: r.pickup || 0, delivery: r.delivery || 0 },
        customerIds: (r.customers || []).map(String),
    };
};

/**
 * GET /api/admin/analytics?range=today|7d|30d|all  (admin)
 * Revenue/orders exclude cancelled and payment-failed orders.
 */
export const getAnalytics = async (req, res) => {
    try {
        const range = RANGES[req.query.range] ? req.query.range : "30d";
        const start = rangeStart(range);

        const [produce, tiffins, totalCustomers, newCustomers] = await Promise.all([
            summarise(SOURCES.produce, start),
            summarise(SOURCES.tiffins, start),
            userModel.countDocuments({}),
            start
                ? userModel.countDocuments({ _id: { $gte: mongoose.Types.ObjectId.createFromTime(Math.floor(start.getTime() / 1000)) } })
                : userModel.countDocuments({}),
        ]);

        const buyers = new Set([...produce.customerIds, ...tiffins.customerIds]);
        const orders = produce.orders + tiffins.orders;
        const revenue = round2(produce.revenue + tiffins.revenue);
        const strip = ({ customerIds, ...rest }) => ({ ...rest, customers: customerIds.length });

        res.json({
            success: true,
            data: {
                range,
                rangeLabel: RANGES[range].label,
                from: start,
                generatedAt: new Date(),
                overall: {
                    revenue,
                    orders,
                    avgOrderValue: orders ? round2(revenue / orders) : 0,
                    active: produce.active + tiffins.active,
                    completed: produce.completed + tiffins.completed,
                    cancelled: produce.cancelled + tiffins.cancelled,
                    payingCustomers: buyers.size,
                    newCustomers,
                    totalCustomers,
                    payment: {
                        cod: produce.payment.cod + tiffins.payment.cod,
                        online: produce.payment.online + tiffins.payment.online,
                    },
                },
                produce: strip(produce),
                tiffins: strip(tiffins),
            },
        });
    } catch (err) {
        console.error("getAnalytics error", err);
        res.status(500).json({ success: false, message: "Could not load analytics" });
    }
};
