import {
    getAllRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole,
} from "../models/role.js"
import { logAudit } from "../utils/auditLogger.js";

export const getRoles = async (req, res) => {
    try {
        const roles = await getAllRoles();
        res.json(roles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getRole = async (req, res) => {
    try {
        const role = await getRoleById(req.params.id);
        if (!role) 
            return res.status(404).json({message: "Role tidak ditemukan"})
        res.json(role);
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
};

export const addRole = async (req, res) => {
    try {
        const { nama_role } = req.body;
        const newRole = await createRole(nama_role);

        await logAudit({
            tableName: "Role",
            action: "INSERT",
            recordId: newRole.id,
            newData: newRole,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.status(201).json(newRole);
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
};

export const editRole = async (req, res) => {
    try {
        const { nama_role } = req.body;
        const updatedRole = await updateRole(req.params.id, nama_role);
        const oldData = await getRoleById(req.params.id);
        if (!oldData)
            return res.status(404).json({ message: "Role Tidak Ditemukan" });

        if(!updatedRole)
            return res.status(404).json({ message: "Role Tidak Ditemukan" });

        await logAudit({
            tableName: "Role",
            action: "UPDATE",
            recordId: req.params.id,
            oldData: oldData,
            newData: updatedRole,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.json(updatedRole);
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
};

export const removeRole = async (req, res) => {
    try {
        const oldData = await getRoleById(req.params.id);
        if (!oldData)
            return res.status(404).json({ message: "Role Tidak Ditemukan" });

        const deletedRole = await deleteRole(req.params.id);
        if (!deletedRole)
            return res.status(404).json({ message: "Role Tidak Ditemukan" });

        await logAudit({
            tableName: "Role",
            action: "DELETE",
            recordId: req.params.id,
            oldData: oldData,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.json({ message: "Role Berhasil Dihapus"});
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
};

