import express from 'express';
import { addComment, getTicketComments } from '../controllers/comment.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.post('/', addComment);
router.get('/:ticketId', getTicketComments);

export default router;
