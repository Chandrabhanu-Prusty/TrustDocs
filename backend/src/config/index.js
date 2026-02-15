import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  ollama: {
    llmModel: process.env.OLLAMA_LLM_MODEL || 'qwen2.5:7b-instruct',
    embedModel: process.env.OLLAMA_EMBED_MODEL || 'mxbai-embed-large',
    temperature: parseFloat(process.env.OLLAMA_TEMPERATURE) || 0.3,
  },
  
  document: {
    chunkSize: parseInt(process.env.CHUNK_SIZE) || 1000,
    chunkOverlap: parseInt(process.env.CHUNK_OVERLAP) || 200,
    maxSummaryLength: parseInt(process.env.MAX_SUMMARY_LENGTH) || 12000,
    similarityTopK: parseInt(process.env.SIMILARITY_TOP_K) || 5,
  },
};