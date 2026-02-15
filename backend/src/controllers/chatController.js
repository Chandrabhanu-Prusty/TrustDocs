import { chatService } from '../lib/chatService.js';
import { logger } from '../utils/logger.js';

/**
 * Controller for chat session operations
 */
export class ChatController {
    /**
     * Create a new chat session
     * @param {Request} req - Express request
     * @param {Response} res - Express response
     */
    async createSession(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { language = 'en' } = req.body;
            const session = await chatService.createSession(userId, language);

            res.status(201).json(session);
        } catch (error) {
            logger.error('Error in createSession controller:', error.message);
            res.status(500).json({
                error: 'Failed to create session',
                details: error.message
            });
        }
    }

    /**
     * Get all chat sessions for the authenticated user
     * @param {Request} req - Express request
     * @param {Response} res - Express response
     */
    async getSessions(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const sessions = await chatService.getSessions(userId);
            res.json(sessions);
        } catch (error) {
            logger.error('Error in getSessions controller:', error.message);
            res.status(500).json({
                error: 'Failed to fetch sessions',
                details: error.message
            });
        }
    }

    /**
     * Get a specific session with messages
     * @param {Request} req - Express request
     * @param {Response} res - Express response
     */
    async getSession(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;
            const sessionData = await chatService.getSessionById(id, userId);

            res.json(sessionData);
        } catch (error) {
            logger.error('Error in getSession controller:', error.message);

            if (error.message === 'Session not found') {
                return res.status(404).json({ error: 'Session not found' });
            }

            res.status(500).json({
                error: 'Failed to fetch session',
                details: error.message
            });
        }
    }

    /**
     * Delete a chat session
     * @param {Request} req - Express request
     * @param {Response} res - Express response
     */
    async deleteSession(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;
            await chatService.deleteSession(id, userId);

            res.json({ success: true });
        } catch (error) {
            logger.error('Error in deleteSession controller:', error.message);
            res.status(500).json({
                error: 'Failed to delete session',
                details: error.message
            });
        }
    }

    /**
     * Update session title
     * @param {Request} req - Express request
     * @param {Response} res - Express response
     */
    async updateSession(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;
            const { title } = req.body;

            if (!title) {
                return res.status(400).json({ error: 'Title is required' });
            }

            const session = await chatService.updateSessionTitle(id, title);
            res.json(session);
        } catch (error) {
            logger.error('Error in updateSession controller:', error.message);
            res.status(500).json({
                error: 'Failed to update session',
                details: error.message
            });
        }
    }
}

// Export singleton instance
export const chatController = new ChatController();
