import express from 'express';
import {
    getCuti,
    getCutiId,
    addCuti,
    editCuti,
    removeCuti
} from '../controllers/cutiController.js';
import { authenticateToken} from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getCuti);           //GET all cuti
router.get('/:id', authenticateToken, getCutiId);      //GET cuti by ID
router.post('/', authenticateToken, addCuti);          //POST new cuti
router.put('/:id', authenticateToken, editCuti);       //PUT update cuti by ID
router.delete('/:id', authenticateToken, removeCuti);  //DELETE cuti by ID

export default router;