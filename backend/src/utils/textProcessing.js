import { config } from '../config/index.js';

/**
 * Split text into overlapping chunks for better context preservation
 * @param {string} text - The text to chunk
 * @param {number} chunkSize - Size of each chunk
 * @param {number} overlap - Number of characters to overlap between chunks
 * @returns {string[]} Array of text chunks
 */
export function chunkText(
  text,
  chunkSize = config.document.chunkSize,
  overlap = config.document.chunkOverlap
) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    start += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Chunk text while preserving page numbers
 * @param {string[]} pages - Array of page texts
 * @param {number} chunkSize - Size of each chunk
 * @param {number} overlap - Number of characters to overlap
 * @returns {Object[]} Array of chunk objects { text, pageNumber }
 */
export function chunkPages(
  pages,
  chunkSize = config.document.chunkSize,
  overlap = config.document.chunkOverlap
) {
  const chunks = [];

  pages.forEach((pageText, pageIndex) => {
    // 1-based page number
    const pageNumber = pageIndex + 1;

    // Chunk this page
    const pageChunks = chunkText(pageText, chunkSize, overlap);

    pageChunks.forEach(chunk => {
      chunks.push({
        text: chunk,
        pageNumber
      });
    });
  });

  return chunks;
}

/**
 * Extract metadata from document text for risk flagging
 * @param {string} text - Document text
 * @returns {Object} Metadata object with boolean flags
 */
export function extractMetadata(text) {
  return {
    hasDateMentions: /\b(deadline|due date|expires|expiration|effective date)\b/i.test(text),
    hasPenalties: /\b(penalty|penalties|fine|fines|fee|fees|charge)\b/i.test(text),
    hasCancellation: /\b(cancel|cancellation|terminate|termination|refund)\b/i.test(text),
    hasAutoRenewal: /\b(auto.?renew|automatic.?renewal|automatically.?renew)\b/i.test(text),
    hasLegalTerms: /\b(agree|consent|waive|liability|indemnify|arbitration)\b/i.test(text),
  };
}

/**
 * Clean and parse JSON response from LLM
 * @param {string} text - Raw LLM response
 * @returns {Object} Parsed JSON object
 */
export function parseJsonResponse(text) {
  const cleanText = text.trim().replace(/```json\n?|\n?```/g, '').trim();
  return JSON.parse(cleanText);
}

/**
 * Validate structured summary format
 * @param {Object} summary - Summary object to validate
 * @returns {Object} Validated and formatted summary
 */
export function validateSummary(summary) {
  return {
    introduction: summary.introduction || "Document uploaded successfully.",
    keyPoints: Array.isArray(summary.keyPoints) ? summary.keyPoints.slice(0, 5) : [],
    warnings: Array.isArray(summary.warnings) ? summary.warnings.slice(0, 3) : [],
    nextSteps: Array.isArray(summary.nextSteps) ? summary.nextSteps.slice(0, 3) : []
  };
}