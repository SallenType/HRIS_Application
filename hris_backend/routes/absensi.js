import express from 'express';
import {
    getAbsensi,
    getAbsenId,
    addAbsen,
    editAbsen,
    removeAbsen,
    clockInWithFace,
    clockOutWithFace,
    receiveAbsenFromFlask,
    findTodaysClockInRoute,
} from '../controllers/absenController.js';
import { authenticateToken} from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.post('/clock-in', authenticateToken, upload.single('foto_absensi'), clockInWithFace);

router.post('/clock-out', authenticateToken, upload.single('foto_absensi'), clockOutWithFace);

router.post('/submit-ai-result', receiveAbsenFromFlask);

router.get('/find-today-clockin/:nip', findTodaysClockInRoute);

router.get('/', authenticateToken, getAbsensi);
router.get('/:id', authenticateToken, getAbsenId);
router.post('/', authenticateToken, addAbsen);
router.put('/:id', editAbsen);
router.delete('/:id', authenticateToken, removeAbsen);

export default router;