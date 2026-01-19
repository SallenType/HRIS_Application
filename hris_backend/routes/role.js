import express from "express";
import {
    getRoles,
    getRole,
    addRole,
    editRole,
    removeRole,
} from "../controllers/roleController.js";
import { authenticateToken } from "../middleware/auth.js";
import { authorizationRoles } from "../middleware/rolemiddleware.js";

const router = express.Router();

router.get("/", authenticateToken, authorizationRoles("HRD"),getRoles);          //GET semua role
router.get("/:id", authenticateToken, authorizationRoles("HRD"), getRole);        //GET role sesuai id
router.post("/", authenticateToken, authorizationRoles("HRD"), addRole);          //POST role
router.put("/:id", authenticateToken, authorizationRoles("HRD"), editRole);       //PUT role
router.delete("/:id", authenticateToken, authorizationRoles("HRD"), removeRole);  //DELETE role

export default router;