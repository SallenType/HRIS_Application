import bcrypt from "bcryptjs";
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    updateKaryawanUserIdByNip,
} from "../models/User.js"
import { logAudit } from "../utils/auditLogger.js";

export const getUsers =  async (req, res) => {
    try {
        const users = await getAllUsers();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};

export const getUser = async (req, res) => {
    try {
        const user = await getUserById(req.params.id);
        if (!user)
            return res.status(404).json({ message: "User Tidak Ditemukan"});
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
};

export const addUser = async (req, res) => {
    try {
        const {nip, email, password, role_id} = req.body;
        const oldData = await getUserById(req.params.id);
        if (oldData)
            return res.status(400).json({ message: "User dengan NIP tersebut sudah ada"});

        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await createUser(nip, email, hashedPassword, role_id);

        if(nip && newUser?.id){
            await updateKaryawanUserIdByNip(nip, newUser.id);
        }

        await logAudit({
            tableName: "User",
            action: "INSERT",
            recordId: newUser.id,
            newData: newUser,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.status(201).json(newUser);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const editUser = async (req, res) => {
    try {
        const { nip, email, password, role_id } = req.body;

        const user = await getUserById(req.params.id);
        if (!user) return res.status(404).json({ message: "User Tidak Ditemukan" });

        // Jika password dikirim, hash dulu, kalau tidak pakai password lama
        const hashedPassword = password ? await bcrypt.hash(password, 10) : user.password_hash;

        const updatedUser = await updateUser(
            req.params.id,
            nip || user.nip,
            email || user.email,
            hashedPassword,
            role_id || user.role_id
        );

        await logAudit({
            tableName: "User",
            action: "UPDATE",
            recordId: req.params.id,
            oldData: user,
            newData: updatedUser,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.json(updatedUser);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


export const removeUser = async (req, res) => {
    try { 
        const oldData = await getUserById(req.params.id);
        if (!oldData)
            return res.status(404).json({ message: "User Tidak Ditemukan"});

        const deletedUser = await deleteUser(req.params.id);
        if(!deletedUser)
            return res.status(404).json({ message: "User Tidak Ditemukan"});

        await logAudit({
            tableName: "User",
            action: "DELETE",
            recordId: req.params.id,
            oldData: oldData,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.json({ message: "User Berhasil Dihapus"});
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};