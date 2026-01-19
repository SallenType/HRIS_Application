import {
    getAllLevels,
    getLevelById,
    createLevel,
    updateLevel,
    deleteLevel
} from '../models/Level.js';
import { logAudit } from "../utils/auditLogger.js";

export const getLevels = async (req, res) => {
    try {
        const levels = await getAllLevels();
        res.json(levels);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getLevel = async (req, res) => {
    try {
        const level = await getLevelById(req.params.id);
        if (!level)
            return res.status(404).json({ message: 'Level Tidak Ditemukan' });

        res.json(level);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


export const addLevel = async (req, res) => {
    try{
        const {nama_level} = req.body;
        const newLevel = await createLevel(nama_level);

        await logAudit({
            tableName: "Level",
            action: "INSERT",
            recordId: newLevel.id,
            newData: newLevel,
            changedBy: req.user?.nama || "SYSTEM"
        });
        res.status(201).json(newLevel);
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};

export const editLevel = async (req, res) => {
    try {
        const {id} = req.params;
        const {nama_level} = req.body;
        const oldData = await getLevelById(id);
        if (!oldData)
            return res.status(404).json({ message: 'Level Tidak Ditemukan'});

        const updatedLevel = await updateLevel(id, nama_level);
        if(!updatedLevel)
            return res.status(404).json({ message:'Level Tidak Ditemukan' });

        await logAudit({
            tableName: "Level",
            action: "UPDATE",
            recordId: id,
            oldData: oldData,
            newData: updatedLevel,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.json(updatedLevel);
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};

export const removeLevel = async (req, res) => {
    try{
        const {id} = req.params;
        const oldData = await getLevelById(id);
        if (!oldData)
            return res.status(404).json({ message: 'Level Tidak Ditemukan'});

        const deletedLevel = await deleteLevel(id);
        if(!deletedLevel)
            return res.status(404).json({ message: 'Level Tidak Ditemukan'})

        await logAudit({
            tableName: "Level",
            action: "DELETE",
            recordId: id,
            oldData: oldData,
            changedBy: req.user?.nama || "SYSTEM"
        });

        res.json({ message: 'Level Berhasil Dihapus', deletedLevel})
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};