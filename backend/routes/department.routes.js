import express from 'express';
import { getDepartments } from '../controllers/department.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, getDepartments);

export default router;
