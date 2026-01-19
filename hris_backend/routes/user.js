import express from "express";
import {
  getUsers,
  getUser,
  addUser,
  editUser,
  removeUser,
} from "../controllers/userController.js";
import { authenticateToken } from "../middleware/auth.js";
import { authorizationRoles } from "../middleware/rolemiddleware.js";

const router = express.Router();

// Semua route di bawah hanya untuk HRD
router.get("/", authenticateToken, authorizationRoles("HRD"), getUsers);         // GET semua user
router.get("/:id", authenticateToken, authorizationRoles("HRD"), getUser);       // GET user by ID
router.post("/", authenticateToken, authorizationRoles("HRD"), addUser);         // Tambah user baru
router.put("/:id", authenticateToken, authorizationRoles("HRD"), editUser);      // Edit user
router.delete("/:id", authenticateToken, authorizationRoles("HRD"), removeUser); // Hapus user

export default router;
