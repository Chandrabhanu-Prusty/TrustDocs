import { questionAnsweringService } from '../lib/questionAnsweringService.js';
import { chatService } from '../lib/chatService.js';
import { logger } from '../utils/logger.js';

/**
 * Controller for question answering operations
 */
export class QuestionController {
  /**
   * Handle question answering
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async askQuestion(req, res) {
    try {
      const { question, language = 'en', sessionId } = req.body;

      // Validate question
      if (!question || question.trim() === '') {
        return res.status(400).json({
          error: 'Question is required'
        });
      }

      // Save user question to DB if sessionId is provided
      if (sessionId) {
        try {
          await chatService.saveMessage(
            sessionId,
            'user',
            question.trim(),
            null,
            null
          );
        } catch (dbError) {
          logger.error('Error saving user message:', dbError.message);
        }
      }

      // Answer question
      const result = await questionAnsweringService.answerQuestion(
        question.trim(),
        language
      );

      // Save AI answer to DB if sessionId is provided
      if (sessionId) {
        try {
          await chatService.saveMessage(
            sessionId,
            'assistant',
            result.answer?.simpleAnswer || 'Answer generated',
            { ...result.answer, sources: result.evidence }, // Merge evidence into structured data
            parseFloat(result.confidence) || null
          );
        } catch (dbError) {
          logger.error('Error saving AI message:', dbError.message);
        }
      }

      res.json(result);

    } catch (error) {
      logger.error('Error in askQuestion controller:', error.message);

      // Check if it's a "no document" error
      if (error.message.includes('No document uploaded')) {
        return res.status(400).json({
          error: error.message
        });
      }

      res.status(500).json({
        error: 'Failed to answer question',
        details: error.message
      });
    }
  }
}

// Export singleton instance
export const questionController = new QuestionController();
