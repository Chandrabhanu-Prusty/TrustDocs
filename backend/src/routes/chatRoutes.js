import express from 'express';
import { chatController } from '../controllers/chatController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All chat routes require authentication
router.use(authMiddleware);

/**
 * @route POST /api/chat/sessions
 * @desc Create a new chat session
 * @access Private
 */
router.post('/sessions', (req, res) => {
    chatController.createSession(req, res);
});

/**
 * @route GET /api/chat/sessions
 * @desc Get all chat sessions for the user
 * @access Private
 */
router.get('/sessions', (req, res) => {
    chatController.getSessions(req, res);
});

/**
 * @route GET /api/chat/sessions/:id
 * @desc Get a specific session with messages
 * @access Private
 */
router.get('/sessions/:id', (req, res) => {
    chatController.getSession(req, res);
});

/**
 * @route PATCH /api/chat/sessions/:id
 * @desc Update session title
 * @access Private
 */
router.patch('/sessions/:id', (req, res) => {
    chatController.updateSession(req, res);
});

/**
 * @route DELETE /api/chat/sessions/:id
 * @desc Delete a chat session
 * @access Private
 */
router.delete('/sessions/:id', (req, res) => {
    chatController.deleteSession(req, res);
});

export default router;
