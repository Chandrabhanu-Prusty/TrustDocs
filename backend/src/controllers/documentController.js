import { documentService } from '../lib/documentService.js';
import { chatService } from '../lib/chatService.js';
import { logger } from '../utils/logger.js';

/**
 * Controller for document upload operations
 */
export class DocumentController {
  /**
   * Handle document upload (PDF or Word)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async uploadDocument(req, res) {
    try {
      // Validate file upload
      if (!req.file) {
        return res.status(400).json({
          error: 'No document file uploaded. Please upload a PDF or Word document.'
        });
      }

      const language = req.body.language || 'en';
      const sessionId = req.body.sessionId; // Optional session ID for persistence
      const { buffer, originalname } = req.file;

      // Process document (auto-detects PDF or Word)
      const result = await documentService.processDocument(buffer, originalname, language);

      // If sessionId is provided, save to Supabase
      if (sessionId) {
        try {
          // Save document metadata
          await chatService.saveDocument(sessionId, {
            filename: result.filename,
            fileType: result.fileType,
            textLength: result.textLength,
            summary: result.summary,
            metadata: result.metadata
          });

          // Save AI summary as a system message
          await chatService.saveMessage(
            sessionId,
            'assistant',
            result.summary?.introduction || 'Document processed successfully',
            result.summary,
            null
          );

          logger.info(`Document saved to session: ${sessionId}`);
        } catch (dbError) {
          logger.error('Error saving to database:', dbError.message);
          // Continue even if DB save fails - document is still processed
        }
      }

      res.json(result);

    } catch (error) {
      logger.error('Error in uploadDocument controller:', error.message);
      res.status(500).json({
        error: 'Failed to process document',
        details: error.message
      });
    }
  }


  /**
   * Get document summary
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  getSummary(req, res) {
    try {
      const summary = documentService.getSummary();

      if (!summary) {
        return res.status(400).json({
          error: 'No document uploaded yet'
        });
      }

      res.json({
        summary,
        metadata: documentService.getMetadata()
      });

    } catch (error) {
      logger.error('Error in getSummary controller:', error.message);
      res.status(500).json({
        error: 'Failed to retrieve summary',
        details: error.message
      });
    }
  }

  /**
   * Health check endpoint
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  getHealth(req, res) {
    res.json({
      status: 'ok',
      documentLoaded: documentService.hasDocument(),
      metadata: documentService.getMetadata(),
    });
  }
}

// Export singleton instance
export const documentController = new DocumentController();