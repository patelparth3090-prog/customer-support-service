import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { 
  getTickets, 
  getTicketById, 
  createTicket, 
  updateTicket, 
  deleteTicket 
} from '../controllers/ticket.controller.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Ensure uploads folder exists
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate a unique safe filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Protect all ticket routes
router.use(authenticate);

router.get('/', getTickets);
router.get('/:id', getTicketById);
router.post('/', upload.array('attachments', 5), createTicket);
router.put('/:id', updateTicket);
router.delete('/:id', isAdmin, deleteTicket);

export default router;
