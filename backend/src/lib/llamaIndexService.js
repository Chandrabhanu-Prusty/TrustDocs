import { Document, VectorStoreIndex, Settings } from 'llamaindex';
import { Ollama, OllamaEmbedding } from '@llamaindex/ollama';
import { config } from '../config/index.js';
import { chunkText } from '../utils/textProcessing.js';
import { logger } from '../utils/logger.js';

/**
 * LlamaIndex service for document indexing and retrieval
 */
class LlamaIndexService {
  constructor() {
    this.vectorIndex = null;
    this.initializeSettings();
  }

  /**
   * Initialize LlamaIndex settings with Ollama models
   */
  initializeSettings() {
    Settings.llm = new Ollama({
      model: config.ollama.llmModel,
      temperature: config.ollama.temperature,
    });

    Settings.embedModel = new OllamaEmbedding({
      model: config.ollama.embedModel,
    });

    logger.success('LlamaIndex settings initialized');
  }

  /**
   * Create vector index from document text or pages
   * @param {string|string[]} input - Document text string or array of page strings
   * @returns {Promise<VectorStoreIndex>} Vector index
   */
  async createIndex(input) {
    try {
      let chunks;
      let documents;

      // Check if input is array of pages or single text string
      if (Array.isArray(input)) {
        // Handle pages array - preserve page numbers
        const { chunkPages } = await import('../utils/textProcessing.js');
        const pageChunks = chunkPages(
          input,
          config.document.chunkSize,
          config.document.chunkOverlap
        );

        logger.chunk(`Created ${pageChunks.length} chunks from ${input.length} pages`);

        documents = pageChunks.map((chunk, index) =>
          new Document({
            text: chunk.text,
            id_: `chunk_${index}`,
            metadata: {
              page_number: chunk.pageNumber
            }
          })
        );
      } else {
        // Handle single text string (legacy/Word docs)
        const textChunks = chunkText(
          input,
          config.document.chunkSize,
          config.document.chunkOverlap
        );

        logger.chunk(`Created ${textChunks.length} chunks`);

        documents = textChunks.map((chunk, index) =>
          new Document({ text: chunk, id_: `chunk_${index}` })
        );
      }

      logger.search('Building vector index...');
      this.vectorIndex = await VectorStoreIndex.fromDocuments(documents);
      logger.success('Vector index created successfully');

      return this.vectorIndex;
    } catch (error) {
      logger.error('Error creating vector index:', error.message);
      throw error;
    }
  }

  /**
   * Retrieve relevant context for a query
   * @param {string} query - User query
   * @param {number} topK - Number of results to retrieve
   * @returns {Promise<Array>} Retrieved nodes with scores
   */
  async retrieveContext(query, topK = config.document.similarityTopK) {
    if (!this.vectorIndex) {
      throw new Error('No vector index available. Please create an index first.');
    }

    try {
      const retriever = this.vectorIndex.asRetriever({ similarityTopK: topK });
      logger.search('Retrieving relevant context...');

      const retrievedNodes = await retriever.retrieve(query);
      logger.success(`Retrieved ${retrievedNodes.length} context chunks`);

      return retrievedNodes;
    } catch (error) {
      logger.error('Error retrieving context:', error.message);
      throw error;
    }
  }

  /**
   * Generate completion using LLM
   * @param {string} prompt - Prompt for the LLM
   * @returns {Promise<string>} LLM response text
   */
  async generateCompletion(prompt) {
    try {
      const llm = Settings.llm;
      const response = await llm.complete({ prompt });
      return response.text;
    } catch (error) {
      logger.error('Error generating completion:', error.message);
      throw error;
    }
  }

  /**
   * Check if index is available
   * @returns {boolean} True if index exists
   */
  hasIndex() {
    return this.vectorIndex !== null;
  }

  /**
   * Reset the index
   */
  resetIndex() {
    this.vectorIndex = null;
    logger.info('Vector index reset');
  }
}

// Export singleton instance
export const llamaIndexService = new LlamaIndexService();