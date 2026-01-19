import {
    getAllCuti,
    getCutiById,
    createCuti,
    updateCuti,
    deleteCuti
} from '../models/Cuti.js';


export const getCuti = async (req, res) => {
  try {
    const userRole = req.user.role_name; // Ambil role dari token
    let cutiList = await getAllCuti(); // pakai model yang sudah ada

    // Filter untuk HRD: hanya lihat cuti yang sudah disetujui SVP atau ditolak
    if (userRole === "HRD") {
      cutiList = cutiList.filter(c => c.status === "Disetujui_SVP" || c.status === "Ditolak_SVP" || c.status === "Disetujui_HRD" || c.status === "Ditolak_HRD");
    }

    res.status(200).json(cutiList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Terjadi kesalahan server", error: err.message });
  }
};


export const getCutiId = async (req, res) => {
    try{
        const {id} = req.params;
        const cuti = await getCutiById(id);
        if(!cuti) 
            return res.status(404).json({ message: 'Cuti Tidak Ditemukan' });
        res.json(cuti);
    } catch (err) {
        res.status(500).json({ err: err.message });
    }
}

export const addCuti = async (req, res) => {
    try{
        const {nip , tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan} = req.body;
        const newCuti = await createCuti(nip, tanggal_pengajuan, tanggal_mulai, tanggal_selesai, alasan);
        res.status(201).json({message: 'Cuti Berhasil Ditambahkan', data: newCuti});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export const editCuti = async (req, res) => {
    try{
        const {id} =req.params;
        const {tanggal_mulai, tanggal_selesai, alasan, status, approved_by} = req.body;
        const updatedCuti = await updateCuti(id, tanggal_mulai, tanggal_selesai, alasan, status, approved_by);
        if(!updatedCuti) 
            return res.status(404).json({ message: 'Cuti Tidak Ditemukan' });
        res.json({ message: 'Cuti Berhasil Diupdate', data: updatedCuti });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

export const removeCuti = async (req, res) => {
    try{
        const {id} = req.params;
        const deletedCuti = await deleteCuti(id);
        if(!deletedCuti) 
            return res.status(404).json({ message: 'Cuti Tidak Ditemukan' });
        res.json({ message: 'Cuti Berhasil Dihapus', data: deletedCuti });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}