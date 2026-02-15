/**
 * Simple logger utility with emoji prefixes
 */
export const logger = {
  info: (message, ...args) => {
    console.log('ℹ️ ', message, ...args);
  },
  
  success: (message, ...args) => {
    console.log('✅', message, ...args);
  },
  
  error: (message, ...args) => {
    console.error('❌', message, ...args);
  },
  
  warn: (message, ...args) => {
    console.warn('⚠️ ', message, ...args);
  },
  
  document: (message, ...args) => {
    console.log('📄', message, ...args);
  },
  
  text: (message, ...args) => {
    console.log('📝', message, ...args);
  },
  
  search: (message, ...args) => {
    console.log('🔍', message, ...args);
  },
  
  metadata: (message, ...args) => {
    console.log('🏷️ ', message, ...args);
  },
  
  question: (message, ...args) => {
    console.log('❓', message, ...args);
  },
  
  answer: (message, ...args) => {
    console.log('💡', message, ...args);
  },
  
  chunk: (message, ...args) => {
    console.log('✂️ ', message, ...args);
  },
  
  summary: (message, ...args) => {
    console.log('📋', message, ...args);
  },
  
  bot: (message, ...args) => {
    console.log('🤖', message, ...args);
  },
  
  server: (message, ...args) => {
    console.log('🚀', message, ...args);
  },
  
  api: (message, ...args) => {
    console.log('📡', message, ...args);
  },
};