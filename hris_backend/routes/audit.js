import express from "express";
import { 
    getAuditLogs,
    deleteAuditLog
 } from "../controllers/auditController.js";
 
import { authenticateToken } from "../middleware/auth.js"; // kalau kamu pakai auth

const router = express.Router();

router.get("/", authenticateToken, getAuditLogs);
router.delete("/:id", authenticateToken, deleteAuditLog);

export default router;
