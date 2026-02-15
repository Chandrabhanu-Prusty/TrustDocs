import mammoth from 'mammoth';
import { llamaIndexService } from './llamaIndexService.js';
import { extractMetadata, parseJsonResponse, validateSummary } from '../utils/textProcessing.js';
import { getSummaryPrompt } from '../utils/prompts.js';
import { getFallbackSummary } from '../utils/fallbacks.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

/**
 * Extract text from PDF buffer using unpdf (ES module compatible)
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<Object>} Extracted pages and full text
 */
async function extractTextFromPDF(buffer) {
  try {
    // Convert Buffer to Uint8Array if needed (multer gives us a Buffer)
    const uint8Array = buffer instanceof Buffer ? new Uint8Array(buffer) : buffer;

    // Dynamic import of unpdf (ES module compatible)
    const { extractText } = await import('unpdf');

    // Extract text from PDF
    const result = await extractText(uint8Array);

    // unpdf returns { text: string[], totalPages: number }
    return {
      fullText: result.text.join('\n\n'),
      pages: result.text
    };
  } catch (error) {
    logger.error('PDF parsing error:', error.message);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

/**
 * Document processing service
 */
class DocumentService {
  constructor() {
    this.currentDocumentText = '';
    this.documentSummary = null;
    this.documentMetadata = {};
  }

  /**
   * Process uploaded document (auto-detects PDF or Word)
   * @param {Buffer} fileBuffer - Document file buffer
   * @param {string} filename - Original filename
   * @param {string} language - Language code
   * @returns {Promise<Object>} Processing result
   */
  async processDocument(fileBuffer, filename, language = 'en') {
    const extension = filename.toLowerCase().split('.').pop();

    if (extension === 'pdf') {
      return this.processPdf(fileBuffer, filename, language);
    } else if (extension === 'docx' || extension === 'doc') {
      return this.processWord(fileBuffer, filename, language);
    } else {
      throw new Error(`Unsupported file format: .${extension}. Please upload PDF or Word documents.`);
    }
  }

  /**
   * Process uploaded PDF file
   * @param {Buffer} fileBuffer - PDF file buffer
   * @param {string} filename - Original filename
   * @param {string} language - Language code
   * @returns {Promise<Object>} Processing result
   */
  async processPdf(fileBuffer, filename, language = 'en') {
    try {
      logger.document(`Processing PDF: ${filename}, Language: ${language}`);

      // Extract text from PDF using unpdf
      const extractionResult = await extractTextFromPDF(fileBuffer);
      this.currentDocumentText = extractionResult.fullText;
      const pages = extractionResult.pages;

      logger.text(`Extracted text length: ${this.currentDocumentText.length}`);

      // Check if text was extracted
      if (!this.currentDocumentText || this.currentDocumentText.length === 0) {
        throw new Error('PDF is empty or unreadable');
      }

      // Extract metadata
      this.documentMetadata = extractMetadata(this.currentDocumentText);
      this.documentMetadata.fileType = 'pdf';
      logger.metadata('Metadata:', this.documentMetadata);

      // Create vector index with page support
      await llamaIndexService.createIndex(pages);

      // Generate summary
      logger.summary(`Generating structured summary in ${language}`);
      this.documentSummary = await this.generateSummary(language);
      logger.success('Summary generated');

      return {
        success: true,
        message: 'PDF uploaded and indexed successfully',
        filename,
        fileType: 'pdf',
        textLength: this.currentDocumentText.length,
        summary: this.documentSummary,
        metadata: this.documentMetadata,
        language
      };
    } catch (error) {
      logger.error('Error processing PDF:', error.message);
      throw error;
    }
  }

  /**
   * Process uploaded Word document (.docx)
   * @param {Buffer} fileBuffer - Word file buffer
   * @param {string} filename - Original filename
   * @param {string} language - Language code
   * @returns {Promise<Object>} Processing result
   */
  async processWord(fileBuffer, filename, language = 'en') {
    try {
      logger.document(`Processing Word document: ${filename}, Language: ${language}`);

      // Extract text from Word document using mammoth
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      this.currentDocumentText = result.value;
      logger.text(`Extracted text length: ${this.currentDocumentText.length}`);

      // Log any warnings from mammoth
      if (result.messages && result.messages.length > 0) {
        result.messages.forEach(msg => logger.warn(`Mammoth: ${msg.message}`));
      }

      // Extract metadata
      this.documentMetadata = extractMetadata(this.currentDocumentText);
      this.documentMetadata.fileType = 'docx';
      logger.metadata('Metadata:', this.documentMetadata);

      // Create vector index
      await llamaIndexService.createIndex(this.currentDocumentText);

      // Generate summary
      logger.summary(`Generating structured summary in ${language}`);
      this.documentSummary = await this.generateSummary(language);
      logger.success('Summary generated');

      return {
        success: true,
        message: 'Word document uploaded and indexed successfully',
        filename,
        fileType: 'docx',
        textLength: this.currentDocumentText.length,
        summary: this.documentSummary,
        metadata: this.documentMetadata,
        language
      };
    } catch (error) {
      logger.error('Error processing Word document:', error.message);
      throw error;
    }
  }

  /**
   * Generate structured summary from document
   * @param {string} language - Language code
   * @returns {Promise<Object>} Structured summary
   */
  async generateSummary(language = 'en') {
    try {
      const summaryText = this.currentDocumentText.slice(0, config.document.maxSummaryLength);
      const prompt = `${getSummaryPrompt(language)}

Document:
${summaryText}

Return ONLY the JSON object:`;

      const response = await llamaIndexService.generateCompletion(prompt);
      const cleanResponse = response.trim();

      // Parse and validate JSON
      const summary = parseJsonResponse(cleanResponse);
      return validateSummary(summary);

    } catch (error) {
      logger.error('Error generating summary:', error.message);
      logger.warn('Using fallback summary');

      // Return fallback summary
      return getFallbackSummary(language);
    }
  }

  /**
   * Get current document summary
   * @returns {Object|null} Document summary
   */
  getSummary() {
    return this.documentSummary;
  }

  /**
   * Get current document metadata
   * @returns {Object} Document metadata
   */
  getMetadata() {
    return this.documentMetadata;
  }

  /**
   * Check if document is loaded
   * @returns {boolean} True if document is loaded
   */
  hasDocument() {
    return this.currentDocumentText.length > 0 && llamaIndexService.hasIndex();
  }

  /**
   * Get current document text
   * @returns {string} Document text
   */
  getDocumentText() {
    return this.currentDocumentText;
  }

  /**
   * Reset document state
   */
  reset() {
    this.currentDocumentText = '';
    this.documentSummary = null;
    this.documentMetadata = {};
    llamaIndexService.resetIndex();
    logger.info('Document service reset');
  }
}

// Export singleton instance
export const documentService = new DocumentService();