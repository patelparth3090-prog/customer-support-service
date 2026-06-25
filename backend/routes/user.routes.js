import express from 'express';
import { getUsers, createUser, updateUser, deleteUser } from '../controllers/user.controller.js';
import { authenticate, isAdmin, isAgentOrAdmin } from '../middleware/auth.js';

const router = express.Router();

// All user management routes require login
router.use(authenticate);

// User list read access allowed for Agents and Admins
router.get('/', isAgentOrAdmin, getUsers);
router.post('/', isAdmin, createUser);
router.put('/:id', isAdmin, updateUser);
router.delete('/:id', isAdmin, deleteUser);

export default router;
