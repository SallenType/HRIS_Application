import express from 'express';
import {
    getLembur,
    getLemburId,
    addLembur,
    editLembur,
    removeLembur,
    approveLembur
}from '../controllers/lemburController.js';
import { authenticateToken} from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getLembur);                   //GET all lembur
router.get('/:id', authenticateToken, getLemburId);            //GET lembur by ID
router.post('/', authenticateToken, addLembur);               //POST new lembur
router.put('/:id', authenticateToken, editLembur);          //PUT update lembur by ID
router.delete('/:id', authenticateToken, removeLembur);    //DELETE lembur by ID

router.patch('/:id/approve', authenticateToken, approveLembur);

export default router;