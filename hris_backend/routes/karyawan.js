import express from 'express';
import {
    getKaryawan,
    getKaryawanNip,
    addKaryawan,
    editKaryawan,
    removeKaryawan,
    getMyProfile,
    editKaryawanProfile
} from '../controllers/karyawanController.js'
import { authenticateToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// === ROUTE MOBILE ===
router.get('/me', authenticateToken, getMyProfile);
router.put('/me', authenticateToken, upload.single('foto_profil'), editKaryawanProfile);


// === ROUTE ADMIN ===
router.get('/', authenticateToken, getKaryawan);
router.get('/:nip', authenticateToken, getKaryawanNip);
router.post('/', authenticateToken, upload.single('foto_profil'), addKaryawan);
router.put('/:nip', authenticateToken, upload.single('foto_profil'), editKaryawan);
router.delete('/:nip', authenticateToken, removeKaryawan);

export default router;
