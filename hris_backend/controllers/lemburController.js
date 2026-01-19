import {
    getAllLembur,
    getLemburById,
    createLembur,
    updateLembur,
    deleteLembur
}from '../models/Lembur.js';

export const getLembur = async (req, res) => {
    try {
        const userRole = req.user.role_name; // Ambil role dari token
        let lemburList = await getAllLembur();

        // Contoh Filter untuk HRD: hanya lihat lembur yang sudah disetujui
        if (userRole === "HRD") {
            lemburList = lemburList.filter(l => l.status === "Disetujui_SVP" || l.status === "Ditolak_SVP" || l.status === "Disetujui_HRD" || l.status === "Ditolak_HRD");
        }

        res.status(200).json(lemburList);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Terjadi kesalahan server", error: err.message });
    }
};

export const getLemburId = async (req, res) => {
    try{
        const { id } = req.params;
        const lembur = await getLemburById(id);
        if(!lembur)
            return res.status(404).json({ message: 'Pengajuan Lembur Tidak Ditemukan'});
        res.json(lembur)
    }catch (err) {
        res.status(500).json({ error: err.message});
    }
}

export const addLembur = async (req, res) => {
    try{
        const {nip, tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur, ditugaskan_oleh} = req.body;
        const newLembur = await createLembur({nip,tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur, ditugaskan_oleh});
        res.status(201).json({ message: 'Pengajuan Lembur Berhasil Ditambahkan', data: newLembur });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export const editLembur = async (req, res) => {
    try{
        const { id } = req.params;
        const {tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur, ditugaskan_oleh, status, approved_by} = req.body;
        const updatedLembur = await updateLembur(id, {tanggal_pengajuan, tanggal_lembur, jam_mulai, jam_selesai, kegiatan, tipe_lembur, ditugaskan_oleh, status, approved_by});
        if(!updatedLembur)
            return res.status(404).json({ message: 'Pengajuan Lembur Tidak Ditemukan'});
        res.json({ message: 'Pengajuan Lembur Berhasil Diupdate', data: updatedLembur });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const removeLembur = async (req, res) => {
    try{
        const { id } = req.params;
        const deletedLembur = await deleteLembur(id);
        if(!deletedLembur)
            return res.status(404).json({ message: 'Pengajuan Lembur Tidak Ditemukan'});
        res.json({ message: 'Pengajuan Lembur Berhasil Dihapus', data: deletedLembur });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const approveLembur = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, approved_by } = req.body;

        const result = await pool.query(`
            UPDATE pengajuan_lembur
            SET status = $1, approved_by = $2
            WHERE id = $3
            RETURNING *
        `, [status, approved_by, id]);

        if (!result.rows[0]) {
            return res.status(404).json({ message: "Pengajuan Lembur Tidak Ditemukan" });
        }

        res.json({
            message: "Status lembur berhasil diperbarui",
            data: result.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
