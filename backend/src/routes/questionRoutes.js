import express from 'express';
import { questionController } from '../controllers/questionController.js';

const router = express.Router();

/**
 * @route POST /api/ask
 * @desc Ask a question about the document
 * @access Public
 */
router.post('/ask', (req, res) => {
  questionController.askQuestion(req, res);
});

export default router;