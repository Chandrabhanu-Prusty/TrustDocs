import supabase from '../config/supabase.js';
import { logger } from '../utils/logger.js';

/**
 * JWT authentication middleware
 * Extracts and verifies user from Supabase JWT token
 */
export const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing or invalid authorization header' });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Validate JWT format (should have 3 parts separated by dots)
        const tokenParts = token.split('.');
        if (tokenParts.length !== 3) {
            logger.warn(`Malformed JWT token: expected 3 parts, got ${tokenParts.length}`);
            logger.warn(`Token preview: ${token.substring(0, 50)}...`);
            return res.status(401).json({
                error: 'Invalid token format',
                details: 'Token must be a valid JWT with 3 segments'
            });
        }

        // Verify JWT with Supabase
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            logger.warn('Auth failed:', error?.message || 'Invalid token');
            return res.status(401).json({ error: 'Invalid or expired token' });
        }

        // Attach user to request object
        req.user = user;
        next();
    } catch (error) {
        logger.error('Auth middleware error:', error.message);

        // Check if it's a network/timeout error
        if (error.cause?.code === 'UND_ERR_CONNECT_TIMEOUT' || error.message.includes('fetch failed')) {
            return res.status(503).json({
                error: 'Service temporarily unavailable',
                message: 'Unable to verify authentication. Please check your internet connection and try again.'
            });
        }

        res.status(500).json({ error: 'Authentication failed' });
    }
};

/**
 * Optional auth middleware - doesn't fail if no token
 * Useful for endpoints that work differently for authenticated users
 */
export const optionalAuthMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const { data: { user } } = await supabase.auth.getUser(token);
            req.user = user || null;
        } else {
            req.user = null;
        }

        next();
    } catch (error) {
        // Continue without user on error
        req.user = null;
        next();
    }
};
