import express from 'express';
import multer from 'multer';
import { documentController } from '../controllers/documentController.js';

const router = express.Router();

// Configure multer for file upload
const upload = multer({ storage: multer.memoryStorage() });

/**
 * @route POST /api/upload
 * @desc Upload document (PDF or Word)
 * @access Public
 */
router.post('/upload', upload.single('document'), (req, res) => {
  documentController.uploadDocument(req, res);
});

/**
 * @route GET /api/summary
 * @desc Get document summary
 * @access Public
 */
router.get('/summary', (req, res) => {
  documentController.getSummary(req, res);
});

/**
 * @route GET /api/health
 * @desc Health check
 * @access Public
 */
router.get('/health', (req, res) => {
  documentController.getHealth(req, res);
});

export default router;