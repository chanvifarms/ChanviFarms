import express from "express";
import { adminLogin } from "../controllers/adminController.js";
import { getAnalytics } from "../controllers/analyticsController.js";
import { getCustomers } from "../controllers/customerController.js";
import adminAuth from "../middleware/adminAuth.js";

const adminRouter = express.Router();

adminRouter.post("/login", adminLogin);
adminRouter.get("/analytics", adminAuth, getAnalytics);
adminRouter.get("/customers", adminAuth, getCustomers);

export default adminRouter;
