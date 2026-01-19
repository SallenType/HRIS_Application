import {
    getAllKaryawan,
    getKaryawanByNip,
    createKaryawan,
    updateKaryawan,
    deleteKaryawan,
    getKaryawanProfileByNip,
    updateMyProfile
} from '../models/Karyawan.js';
import { logAudit } from "../utils/auditLogger.js";

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios'; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FLASK_URL = "http://localhost:5001";
const EXPRESS_BASE_URL = "http://192.168.2.115:5000"; 


const callFlaskEncode = async (nip, fotoPath) => {
    if (!fotoPath) return;
    try {
        await axios.post(`${FLASK_URL}/encode-profile`, {
            nip: nip,
            image_url: `${EXPRESS_BASE_URL}/${fotoPath}`, 
        });
        console.log(`✅ NIP ${nip} berhasil di-encode oleh Flask.`);
    } catch (encodeErr) {
        console.error("⚠️ Gagal encode wajah ke Flask:", encodeErr.message);
    }
}

const callFlaskDeleteEncoding = async (nip) => {
    try {
        await axios.post(`${FLASK_URL}/delete-encoding`, { nip: nip });
        console.log(`🗑️ Cache encoding NIP ${nip} berhasil dihapus dari Flask.`);
    } catch (err) {
        console.error(`⚠️ Gagal menghapus cache Flask untuk NIP ${nip}:`, err.message);
    }
}

export const getMyProfile = async (req, res) => {
    try {
        const loggedInUserNip = req.user?.nip;
        if (!loggedInUserNip) {
            return res.status(403).json({ message: 'NIP tidak ditemukan di dalam token otentikasi.' });
        }
        const karyawanProfile = await getKaryawanProfileByNip(loggedInUserNip);
        if (!karyawanProfile) {
            return res.status(404).json({ message: 'Data profil karyawan tidak ditemukan.' });
        }
        return res.status(200).json({ message: 'Profil berhasil diambil', data: karyawanProfile });
    } catch (err) {
        console.error('Gagal mengambil profil:', err);
        return res.status(500).json({ error: err.message });
    }
};

export const getKaryawan = async (req, res) => {
    try {
        const karyawan = await getAllKaryawan();
        return res.status(200).json({ message: 'Data karyawan berhasil diambil', data: karyawan });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

export const getKaryawanNip = async (req, res) => {
    try {
        const { nip } = req.params;
        const karyawan = await getKaryawanByNip(nip);
        if (!karyawan) {
            return res.status(404).json({ message: 'Karyawan tidak ditemukan' });
        }
        return res.status(200).json({ message: 'Data karyawan berhasil diambil', data: karyawan });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

export const addKaryawan = async (req, res) => {
    try {
        const data = { ...req.body };

        if (req.file) {
            data.foto_profil = 'uploads/profiles/' + req.file.filename;
        } else {
            data.foto_profil = null;
        }

        Object.keys(data).forEach((key) => {
            if (data[key] === "" || data[key] === "null" || data[key] === undefined) {
                data[key] = null;
            }
        });

        if (!data.nip || !data.nama_lengkap) {
            return res.status(400).json({ message: "nip & nama_lengkap wajib diisi" });
        }

        const newKaryawan = await createKaryawan(data);

        res.status(201).json({
            message: "Karyawan berhasil ditambahkan",
            data: newKaryawan,
        });

        if (newKaryawan.foto_profil && newKaryawan.nip) {
            callFlaskEncode(newKaryawan.nip, newKaryawan.foto_profil)
                .catch(err => console.error("Flask error:", err.message));
        }

        logAudit({
            tableName: "karyawan",
            action: "INSERT",
            recordId: newKaryawan.nip,
            newData: newKaryawan,
            changedBy: req.user?.nama || "SYSTEM",
        }).catch(err => console.error("Audit error:", err.message));

    } catch (err) {
        console.error("Insert error:", err);
        return res.status(500).json({ message: "Gagal menambah karyawan" });
    }
};



export const editKaryawan = async (req, res) => {
    try {
        const { nip } = req.params;
        const currentKaryawan = await getKaryawanByNip(nip);
        if (!currentKaryawan)
            return res.status(404).json({ message: "Karyawan tidak ditemukan" });

        const data = { ...req.body };
        let newFotoPath = null;
        const photoWasUpdated = !!req.file || (data.foto_profil === "" || data.foto_profil === "null");

        if (req.file) {
            // Hapus foto lama dulu jika ada
            if (currentKaryawan.foto_profil) {
                const oldPath = path.join(__dirname, '..', currentKaryawan.foto_profil);
                fs.unlink(oldPath, (err) => {
                    if (err) {
                        console.error("⚠️ Gagal menghapus foto lama:", err.message);
                    } else {
                        console.log("🗑️ Foto lama berhasil dihapus:", oldPath);
                    }
                });
            }
            // Simpan foto baru
            newFotoPath = 'uploads/profiles/' + req.file.filename;
            data.foto_profil = newFotoPath;
        } 
        else if (data.foto_profil === "" || data.foto_profil === "null") {
            // Hapus foto lama fisik jika ada
            if (currentKaryawan.foto_profil) {
                const oldPath = path.join(__dirname, '..', currentKaryawan.foto_profil);
                fs.unlink(oldPath, (err) => {
                    if (err) console.error("⚠️ Gagal menghapus foto lama (set null):", err.message);
                });
            }
            data.foto_profil = null;
        } 
        // 🔹 Kalau tidak ubah foto, tetap pakai yang lama
        else {
            data.foto_profil = currentKaryawan.foto_profil;
        }

        Object.keys(data).forEach((key) => {
            if (data[key] === "" || data[key] === "null" || data[key] === undefined) {
                data[key] = null;
            }
        });

        console.log("🧾 Data dikirim ke update:", data);

        const updated = await updateKaryawan(nip, data);

        if (photoWasUpdated && updated.foto_profil) {
            await callFlaskEncode(updated.nip, updated.foto_profil);
        } else if (photoWasUpdated && !updated.foto_profil) {
             await callFlaskDeleteEncoding(updated.nip);
        }


        await logAudit({
            tableName: "karyawan",
            action: "UPDATE",
            recordId: nip,
            oldData: currentKaryawan,
            newData: updated,
            changedBy: req.user?.nama || "SYSTEM"
        });

        return res.status(200).json({
            message: "Karyawan berhasil diperbarui",
            data: updated,
        });
    } catch (err) {
        console.error("Error saat edit karyawan:", err.message);
        res.status(500).json({ error: err.message });
    }
};


export const removeKaryawan = async (req, res) => {
    try {
        const { nip } = req.params;
        const currentKaryawan = await getKaryawanByNip(nip);
        const oldData = currentKaryawan;
        
        if (!currentKaryawan) {
            return res.status(404).json({ message: 'Karyawan tidak ditemukan' });
        }
        
        const fileToDelete = currentKaryawan.foto_profil || null;
        
        const deletedKaryawan = await deleteKaryawan(nip);

        await callFlaskDeleteEncoding(nip);

        if (fileToDelete) {
            const fullOldPath = path.join(__dirname, '..', fileToDelete);
            fs.unlink(fullOldPath, (err) => {
                if (err) {
                    console.error(`Gagal menghapus file (saat delete): ${fullOldPath}`, err);
                } else {
                    console.log(`Berhasil menghapus file (saat delete): ${fullOldPath}`);
                }
            });
        }

        await logAudit({
            tableName: "karyawan",
            action: "DELETE",
            recordId: nip,
            oldData,
            changedBy: req.user?.nama || "SYSTEM"
        });

        return res.status(200).json({ message: 'Karyawan berhasil dihapus', data: deletedKaryawan });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

export const editKaryawanAdmin = async (req, res) => {
    try {
        const { nip } = req.params;
        const current = await getKaryawanByNip(nip);

        if (!current) {
            return res.status(404).json({ message: "Karyawan tidak ditemukan" });
        }

        const data = { ...req.body };

        // foto jika ada
        if (req.file) {
            data.foto_profil = 'uploads/profiles/' + req.file.filename;
        }

        // bersihkan string "" jadi null
        Object.keys(data).forEach((k) => {
            if (data[k] === "" || data[k] === "null") data[k] = null;
        });

        const updated = await updateKaryawan(nip, data);

        return res.status(200).json({
            message: "Admin: karyawan berhasil diperbarui",
            data: updated,
        });
    } catch (err) {
        console.error("Error admin update:", err);
        return res.status(500).json({ error: err.message });
    }
};

export const editKaryawanProfile = async (req, res) => {
    try {
        const nip = req.user.nip;
        const { nama_lengkap, alamat, handphone } = req.body;

        let foto_profil = null;

        if (req.file) {
        foto_profil = 'uploads/profiles/' + req.file.filename;
        } 
        else if (req.body.delete_foto === 'true') {
            foto_profil = null; 
        }

        const updated = await updateMyProfile(nip, {
        nama_lengkap,
        alamat,
        handphone,
        foto_profil: foto_profil // Kirim path baru/null
        });
        
        if (updated.foto_profil && req.file) {
            await callFlaskEncode(updated.nip, updated.foto_profil);
        } else if (!updated.foto_profil && req.body.delete_foto === 'true') {
            await callFlaskDeleteEncoding(updated.nip);
        }
        
        res.status(200).json({
            message: "Profil berhasil diperbarui",
            data: updated
        });

    } catch (error) {
        console.error("Edit Profile Error:", error);
        res.status(500).json({ message: "Gagal update profil" });
    }
};