import {
  getAllDepartemen,
  getDepartemenById,
  createDepartemen,
  updateDepartemen,
  deleteDepartemen
} from '../models/Departemen.js';
import { logAudit } from "../utils/auditLogger.js";

export const getDepartemen = async (req, res) => {
  try {
    const departemen = await getAllDepartemen();
    res.json(departemen);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getDepartemenId = async (req, res) => {
  try {
    const departemen = await getDepartemenById(req.params.id);
    if (!departemen)
      return res.status(404).json({ message: 'Departemen tidak ditemukan' });
    res.json(departemen);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addDepartemen = async (req, res) => {
  try {
    const { nama_departemen, jenis_departemen } = req.body;
    const newDepartemen = await createDepartemen(nama_departemen, jenis_departemen);

    // 🧾 Audit log
    await logAudit({
      tableName: "departemen",
      action: "INSERT",
      recordId: newDepartemen.id, // ✅ ID record
      newData: newDepartemen,     // ✅ Data baru
      changedBy: req.user?.nama || "SYSTEM"
    });

    res.status(201).json(newDepartemen);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const editDepartemen = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_departemen, jenis_departemen } = req.body;

    const oldData = await getDepartemenById(id);
    if (!oldData)
      return res.status(404).json({ message: 'Departemen tidak ditemukan' });

    const updatedDepartemen = await updateDepartemen(id, nama_departemen, jenis_departemen);

    await logAudit({
      tableName: "departemen",
      action: "UPDATE",
      recordId: id,
      oldData,
      newData: updatedDepartemen,
      changedBy: req.user?.nama || "SYSTEM"
    });

    res.json(updatedDepartemen);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const removeDepartemen = async (req, res) => {
  try {
    const { id } = req.params;
    const oldData = await getDepartemenById(id);
    if (!oldData)
      return res.status(404).json({ message: 'Departemen tidak ditemukan' });

    const deletedDepartemen = await deleteDepartemen(id);

    await logAudit({
      tableName: "departemen",
      action: "DELETE",
      recordId: id,
      oldData,
      changedBy: req.user?.nama || "SYSTEM"
    });

    res.json({
      message: 'Departemen berhasil dihapus',
      data: deletedDepartemen
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
