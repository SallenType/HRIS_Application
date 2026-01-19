import {
    getAllAbsen,
    getAbsensiById,
    createAbsen,
    updateAbsen,
    deleteAbsen,
    findTodaysClockIn
} from '../models/Absen.js';

import path from "path";
import fs from 'fs'; 
import { fileURLToPath } from 'url'; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'absensi'); 

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const saveBase64Image = (base64String, nip) => {
    const base64Data = base64String.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, 'base64');
    
    const filename = `absensi_${nip}_${Date.now()}.jpg`;
    const fullPath = path.join(UPLOAD_DIR, filename);

    fs.writeFileSync(fullPath, buffer);
    
    return `uploads/absensi/${filename}`; 
};


// const verifyFaceWithAI = async (nip, selfieAbsolutPath) => {
//     throw new Error("Fungsi verifyFaceWithAI di Express tidak digunakan di alur Mobile -> Flask -> Express.");
// };

export const getAbsensi = async (req, res) => { 
    try {
        const absen = await getAllAbsen();
        res.json(absen);
    } catch (err) {
        res.status(500).json({ error: err.message});
    }
};

export const getAbsenId = async (req, res) => { 
    try {
        const { id } = req.params;
        const absen = await getAbsensiById(id);
        if(!absen) {
            return res.status(404).json({ message: 'Absen Tidak Ditemukan' });
        }
        res.json(absen);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const addAbsen = async (req, res) => { 
    try {
        const { nip, tanggal, jam_masuk, jam_keluar = null, menit_terlambat = null } = req.body;
        if (!nip || !tanggal || !jam_masuk) {
            return res.status(400).json({ message: "NIP, tanggal, dan jam_masuk wajib diisi" });
        }
        const newAbsen = await createAbsen({ nip, tanggal, jam_masuk, jam_keluar, menit_terlambat });
        res.status(201).json({ message: "Absen Berhasil Ditambahkan", data: newAbsen });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const editAbsen = async (req, res) => { 
    try {
        const { id } = req.params;
        const { jam_keluar = null, menit_terlambat = null } = req.body;
        const updatedAbsen = await updateAbsen(id, { jam_keluar, menit_terlambat });
        if (!updatedAbsen) {
            return res.status(404).json({ message: "Absen Tidak Ditemukan" });
        }
        res.json({ message: "Absen Berhasil Diupdate", data: updatedAbsen });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const removeAbsen = async (req, res) => { 
    try {
        const {id} = req.params;
        const deletedAbsen = await deleteAbsen(id);
        if(!deletedAbsen) 
            return res.status(404).json({ message: 'Absen Tidak Ditemukan' });
        res.json({ message: 'Absen Berhasil Dihapus', data: deletedAbsen });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


export const clockInWithFace = async (req, res) => {
    return res.status(501).json({ error: "Gunakan Flask /absensi/clock-in untuk absensi berbasis AI." });
};

export const clockOutWithFace = async (req, res) => {
    return res.status(501).json({ error: "Gunakan Flask /absensi/clock-out untuk absensi berbasis AI." });
};


export const receiveAbsenFromFlask = async (req, res) => {
    let savedFilePath = null;
    
    try {
        const absensiData = req.body; 

        if (!absensiData.nip || !absensiData.jam_masuk) {
             return res.status(400).json({ message: "Payload tidak lengkap dari Flask" });
        }
        
        const base64Photo = absensiData.foto_absensi;

        if (absensiData.status_absensi === 'Wajah Cocok' && base64Photo) {
            
            savedFilePath = saveBase64Image(base64Photo, absensiData.nip);
            
            absensiData.foto_absensi = savedFilePath;
            
            const newAbsen = await createAbsen(absensiData); 
            
            return res.status(201).json({ 
                message: "Absensi berhasil dicatat oleh Express", 
                data: newAbsen,
                filePath: savedFilePath
            });

        } else {
             absensiData.foto_absensi = null; 
             
             if (absensiData.status_absensi === 'Wajah Cocok') {
                 const newAbsen = await createAbsen(absensiData); 
                 return res.status(201).json({ message: "Absensi dicatat (tanpa foto)", data: newAbsen });
             }
             
             // Kasus Gagal Total
             return res.status(200).json({ 
                 message: "Verifikasi gagal, tidak dicatat ke DB", 
                 data: absensiData 
             });
        }
    } catch (err) {
        if (savedFilePath && fs.existsSync(path.join(__dirname, '..', savedFilePath))) {
            fs.unlinkSync(path.join(__dirname, '..', savedFilePath));
            console.warn(`File ${savedFilePath} dihapus karena error DB/SQL: ${err.message}`);
        }
        
        console.error("Error saat menerima data dari Flask:", err.message);
        res.status(500).json({ error: err.message });
    }
};

export const findTodaysClockInRoute = async (req, res) => {
    try {
        const { nip } = req.params;
        
        if (!nip) {
            return res.status(400).json({ error: "NIP wajib diisi untuk pencarian." });
        }

        const absenHariIni = await findTodaysClockIn(nip); 
        
        if (!absenHariIni) {
            return res.status(404).json({ message: "Absensi masuk hari ini tidak ditemukan." });
        }
        res.json(absenHariIni); 

    } catch (err) {
        console.error("Error finding today's clock in:", err);
        res.status(500).json({ error: err.message });
    }
};