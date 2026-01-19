import{
    getAllJabatan,
    getJabatanById,
    createJabatan,
    updateJabatan,
    deleteJabatan
} from '../models/Jabatan.js';
import { logAudit } from "../utils/auditLogger.js";

export const getJabatan = async (req, res) => {
    try {
        const jabatan = await getAllJabatan();
        res.json(jabatan);
    }catch (err) {
        res.status(500).json({ error: err.message});
    }
};

export const getJabatanId = async (req, res) => {
  try {
    const jabatan = await getJabatanById(req.params.id);
    if (!jabatan)
      return res.status(404).json({ message: "Jabatan Tidak Ditemukan" });

    res.json(jabatan); // 🔥 WAJIB
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const addJabatan = async (req, res) => {
    try{
        const {departemen_id, level_jabatan_id} = req.body;
        const newJabatan = await createJabatan({departemen_id, level_jabatan_id});

        await logAudit({
            tableName: "Jabatan",
            action: "INSERT",
            recordId: newJabatan.id,
            newData: newJabatan,
            changedBy: req.user?.nama || "SYSTEM"
        });
        res.status(201).json(newJabatan);
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};

export const editJabatan = async (req, res) => {
    try {
        const { id } = req.params;
        const { departemen_id, level_jabatan_id } = req.body;

        const oldData = await getJabatanById(id);
        if (!oldData)
            return res.status(404).json({ message: 'Jabatan Tidak Ditemukan' });

        const updatedJabatan = await updateJabatan(id, {
            departemen_id,
            level_jabatan_id
        });

        if (!updatedJabatan)
            return res.status(404).json({ message: 'Jabatan Tidak Ditemukan' });

        // await logAudit({
        //     tableName: "Jabatan",
        //     action: "UPDATE",
        //     recordId: id,
        //     oldData: oldData,
        //     newData: updatedJabatan,
        //     changedBy: req.user?.nama || "SYSTEM"
        // });

        res.json({
            message: "Jabatan berhasil diupdate",
            data: updatedJabatan
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


export const removeJabatan = async (req, res) => {
    try{
        const {id} = req.params;
        const oldData = await getJabatanById(id);
        if (!oldData)
            return res.status(404).json({ message: 'Jabatan Tidak Ditemukan'});

        const deletedJabatan = await deleteJabatan(id);
        if(!deletedJabatan)
            return res.status(404).json({ message: 'Jabatan Tidak Ditemukan'})
        await logAudit({
            tableName: "Jabatan",
            action: "DELETE",
            recordId: id,
            oldData: oldData,
            changedBy: req.user?.nama || "SYSTEM"
        });
        res.json({ message: 'Level Berhasil Dihapus', deletedJabatan})
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};