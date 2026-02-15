import supabase from '../config/supabase.js';
import { logger } from '../utils/logger.js';

/**
 * Chat service for Supabase operations
 */
class ChatService {
    /**
     * Create a new chat session
     * @param {string} userId - User's UUID
     * @param {string} language - Language code
     * @returns {Promise<Object>} Created session
     */
    async createSession(userId, language = 'en') {
        try {
            const { data, error } = await supabase
                .from('chat_sessions')
                .insert({
                    user_id: userId,
                    title: 'New Chat',
                    language
                })
                .select()
                .single();

            if (error) throw error;
            logger.info(`Created chat session: ${data.id}`);
            return data;
        } catch (error) {
            logger.error('Error creating session:', error.message);
            throw error;
        }
    }

    /**
     * Get all chat sessions for a user
     * @param {string} userId - User's UUID
     * @returns {Promise<Array>} List of sessions
     */
    async getSessions(userId) {
        try {
            const { data, error } = await supabase
                .from('chat_sessions')
                .select('id, title, language, created_at, updated_at')
                .eq('user_id', userId)
                .order('updated_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            logger.error('Error fetching sessions:', error.message);
            throw error;
        }
    }

    /**
     * Get a specific session with its document and messages
     * @param {string} sessionId - Session UUID
     * @param {string} userId - User's UUID (for security)
     * @returns {Promise<Object>} Session with document and messages
     */
    async getSessionById(sessionId, userId) {
        try {
            // Get session
            const { data: session, error: sessionError } = await supabase
                .from('chat_sessions')
                .select('*')
                .eq('id', sessionId)
                .eq('user_id', userId)
                .single();

            if (sessionError) throw sessionError;
            if (!session) throw new Error('Session not found');

            // Get document
            const { data: documents } = await supabase
                .from('documents')
                .select('*')
                .eq('session_id', sessionId)
                .limit(1);

            // Get messages
            const { data: messages } = await supabase
                .from('messages')
                .select('*')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: true });

            return {
                session,
                document: documents?.[0] || null,
                messages: messages || []
            };
        } catch (error) {
            logger.error('Error fetching session:', error.message);
            throw error;
        }
    }

    /**
     * Update session title
     * @param {string} sessionId - Session UUID
     * @param {string} title - New title
     * @returns {Promise<Object>} Updated session
     */
    async updateSessionTitle(sessionId, title) {
        try {
            const { data, error } = await supabase
                .from('chat_sessions')
                .update({ title, updated_at: new Date().toISOString() })
                .eq('id', sessionId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            logger.error('Error updating session title:', error.message);
            throw error;
        }
    }

    /**
     * Delete a chat session
     * @param {string} sessionId - Session UUID
     * @param {string} userId - User's UUID (for security)
     * @returns {Promise<boolean>} Success status
     */
    async deleteSession(sessionId, userId) {
        try {
            const { error } = await supabase
                .from('chat_sessions')
                .delete()
                .eq('id', sessionId)
                .eq('user_id', userId);

            if (error) throw error;
            logger.info(`Deleted chat session: ${sessionId}`);
            return true;
        } catch (error) {
            logger.error('Error deleting session:', error.message);
            throw error;
        }
    }

    /**
     * Save document metadata to a session
     * @param {string} sessionId - Session UUID
     * @param {Object} docData - Document data
     * @returns {Promise<Object>} Saved document record
     */
    async saveDocument(sessionId, docData) {
        try {
            const { data, error } = await supabase
                .from('documents')
                .insert({
                    session_id: sessionId,
                    filename: docData.filename,
                    file_type: docData.fileType,
                    text_length: docData.textLength,
                    summary: docData.summary,
                    metadata: docData.metadata
                })
                .select()
                .single();

            if (error) throw error;

            // Update session title to document name
            await this.updateSessionTitle(sessionId, docData.filename);

            logger.info(`Saved document: ${docData.filename} to session: ${sessionId}`);
            return data;
        } catch (error) {
            logger.error('Error saving document:', error.message);
            throw error;
        }
    }

    /**
     * Save a message to a session
     * @param {string} sessionId - Session UUID
     * @param {string} role - 'user' | 'assistant' | 'system'
     * @param {string} content - Message content
     * @param {Object} structuredData - Optional structured data (for AI responses)
     * @param {number} confidence - Optional confidence score
     * @returns {Promise<Object>} Saved message record
     */
    async saveMessage(sessionId, role, content, structuredData = null, confidence = null) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .insert({
                    session_id: sessionId,
                    role,
                    content,
                    structured_data: structuredData,
                    confidence
                })
                .select()
                .single();

            if (error) throw error;

            // Update session timestamp
            await supabase
                .from('chat_sessions')
                .update({ updated_at: new Date().toISOString() })
                .eq('id', sessionId);

            return data;
        } catch (error) {
            logger.error('Error saving message:', error.message);
            throw error;
        }
    }
}

// Export singleton instance
export const chatService = new ChatService();
