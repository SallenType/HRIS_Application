// routes/dashboard.js
import express from "express";
import { getDashboardStats, absensiBulanan } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/", getDashboardStats);
router.get("/absensi-bulanan", absensiBulanan);

export default router;
