import express from 'express';
import {
    getDepartemen,
    getDepartemenId,
    addDepartemen,
    editDepartemen,
    removeDepartemen
} from '../controllers/departemenController.js';
import { authorizationRoles } from "../middleware/rolemiddleware.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.get('/', authenticateToken, authorizationRoles("HRD", "Supervisor", "Koordinator"), getDepartemen);         //GET all departemen
router.get('/:id', authenticateToken, authorizationRoles("HRD", "Supervisor", "Koordinator"), getDepartemenId)     //GET departemen By Id
router.post('/', authenticateToken, authorizationRoles("HRD"), addDepartemen);         //GET all departemen
router.put('/:id', authenticateToken, authorizationRoles("HRD"), editDepartemen);         //GET all departemen
router.delete('/:id', authenticateToken, authorizationRoles("HRD"), removeDepartemen);         //GET all departemen

export default router;