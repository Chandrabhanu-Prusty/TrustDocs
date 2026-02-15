const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Get auth headers with token
 * @param {string} token - JWT token
 * @returns {Object} Headers object
 */
const getHeaders = (token) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
});

/**
 * Create a new chat session
 * @param {string} token - JWT token
 * @param {string} language - Language code
 * @returns {Promise<Object>} Created session
 */
export const createSession = async (token, language = 'en') => {
    const res = await fetch(`${API_URL}/api/chat/sessions`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ language }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create session');
    }

    return res.json();
};

/**
 * Get all chat sessions
 * @param {string} token - JWT token
 * @returns {Promise<Array>} List of sessions
 */
export const getSessions = async (token) => {
    const res = await fetch(`${API_URL}/api/chat/sessions`, {
        method: 'GET',
        headers: getHeaders(token),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to fetch sessions');
    }

    return res.json();
};

/**
 * Get a specific session with history
 * @param {string} token - JWT token
 * @param {string} sessionId - Session ID
 * @returns {Promise<Object>} Session data
 */
export const getSession = async (token, sessionId) => {
    const res = await fetch(`${API_URL}/api/chat/sessions/${sessionId}`, {
        method: 'GET',
        headers: getHeaders(token),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to fetch session');
    }

    return res.json();
};

/**
 * Delete a session
 * @param {string} token - JWT token
 * @param {string} sessionId - Session ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteSession = async (token, sessionId) => {
    const res = await fetch(`${API_URL}/api/chat/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: getHeaders(token),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to delete session');
    }

    return true;
};

/**
 * Update session title
 * @param {string} token - JWT token
 * @param {string} sessionId - Session ID
 * @param {string} title - New title
 * @returns {Promise<Object>} Updated session
 */
export const updateSession = async (token, sessionId, title) => {
    const res = await fetch(`${API_URL}/api/chat/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: getHeaders(token),
        body: JSON.stringify({ title }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update session');
    }

    return res.json();
};
