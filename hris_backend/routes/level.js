import express from 'express';
import {
    getLevels,
    getLevel,
    addLevel,
    editLevel,
    removeLevel
} from '../controllers/levelController.js';
import { authorizationRoles } from "../middleware/rolemiddleware.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.get('/', authenticateToken, authorizationRoles("HRD", "Supervisor", "Koordinator"), getLevels);             // GET ALL Level
router.get('/:id', authenticateToken, authorizationRoles("HRD", "Supervisor", "Koordinator"), getLevel);             // GET Level By ID
router.post('/', authenticateToken, authorizationRoles("HRD"), addLevel);             // POST Level
router.put('/:id', authenticateToken, authorizationRoles("HRD"), editLevel);             // PUT Level
router.delete('/:id', authenticateToken, authorizationRoles("HRD"), removeLevel);             // DELETE Level

export default router;