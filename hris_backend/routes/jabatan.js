import express from 'express';
import {
    getJabatan,
    getJabatanId,
    addJabatan,
    editJabatan,
    removeJabatan
} from '../controllers/jabatanController.js';
import { authenticateToken } from "../middleware/auth.js";
import { authorizationRoles } from "../middleware/rolemiddleware.js";

const router = express.Router();

router.get('/', authenticateToken, authorizationRoles("HRD", "Supervisor", "Koordinator"), getJabatan);               // GET ALL jabatan
router.get('/:id', authenticateToken, authorizationRoles("HRD", "Supervisor", "Koordinator"), getJabatanId);             // GET jabatan By ID
router.post('/', authenticateToken, authorizationRoles("HRD"), addJabatan);               // POST jabatan
router.put('/:id', authenticateToken, authorizationRoles("HRD"), editJabatan);            // PUT jabatan
router.delete('/:id', authenticateToken, authorizationRoles("HRD"), removeJabatan);       // DELETE jabatan

export default router;