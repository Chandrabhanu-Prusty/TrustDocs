import { llamaIndexService } from './llamaIndexService.js';
import { documentService } from './documentService.js';
import { getAnswerPrompt } from '../utils/prompts.js';
import { parseJsonResponse } from '../utils/textProcessing.js';
import { logger } from '../utils/logger.js';

/**
 * Question answering service
 */
class QuestionAnsweringService {
  /**
   * Answer a question based on the loaded document
   * @param {string} question - User's question
   * @param {string} language - Language code
   * @returns {Promise<Object>} Answer with evidence and metadata
   */
  async answerQuestion(question, language = 'en') {
    try {
      if (!documentService.hasDocument()) {
        throw new Error('No document uploaded. Please upload a PDF or Word document first.');
      }

      logger.question(`Question: ${question}, Language: ${language}`);

      // Retrieve relevant context
      const retrievedNodes = await llamaIndexService.retrieveContext(question);

      // Combine retrieved chunks into context
      const contextChunks = retrievedNodes.map(node => node.node.text.trim());
      const combinedContext = contextChunks.join('\n\n---\n\n');

      logger.info(`Context length: ${combinedContext.length} characters`);

      // Create prompt with context
      const prompt = getAnswerPrompt(question, combinedContext, language);

      // Generate answer
      logger.bot('Generating answer...');
      const llmResponse = await llamaIndexService.generateCompletion(prompt);
      logger.answer('Raw response:', llmResponse);

      // Parse structured answer
      const structuredAnswer = this.parseAnswer(llmResponse);

      // Extract evidence from retrieved nodes
      const evidence = this.formatEvidence(retrievedNodes);

      // Calculate average confidence
      const avgConfidence = this.calculateConfidence(evidence);

      return {
        answer: structuredAnswer,
        evidence,
        question,
        confidence: avgConfidence,
        metadata: documentService.getMetadata(),
        language
      };

    } catch (error) {
      logger.error('Error answering question:', error.message);
      throw error;
    }
  }

  /**
   * Parse LLM response into structured answer
   * @param {string} response - Raw LLM response
   * @returns {Object} Structured answer
   */
  parseAnswer(response) {
    try {
      return parseJsonResponse(response);
    } catch (parseError) {
      logger.error('Failed to parse JSON, using fallback. Error:', parseError.message);

      // Fallback: use raw response
      return {
        simpleAnswer: response.slice(0, 500),
        breakdown: [],
        keyFacts: []
      };
    }
  }

  /**
   * Format evidence from retrieved nodes
   * @param {Array} retrievedNodes - Retrieved context nodes
   * @returns {Array} Formatted evidence
   */
  formatEvidence(retrievedNodes) {
    return retrievedNodes.map((node, index) => {
      const cleanText = node.node.text.trim().replace(/\s+/g, ' ');
      // Extract page number from metadata if available
      const pageNumber = node.node.metadata?.page_number;

      return {
        text: cleanText.slice(0, 250),
        score: node.score?.toFixed(3),
        chunkId: node.node.id_,
        rank: index + 1,
        pageNumber: pageNumber || null
      };
    });
  }

  /**
   * Calculate average confidence score
   * @param {Array} evidence - Evidence array
   * @returns {string} Average confidence score
   */
  calculateConfidence(evidence) {
    if (evidence.length === 0) return '0.000';

    const sum = evidence.reduce((acc, e) => acc + parseFloat(e.score || 0), 0);
    return (sum / evidence.length).toFixed(3);
  }
}

// Export singleton instance
export const questionAnsweringService = new QuestionAnsweringService();