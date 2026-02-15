import express from 'express';
import documentRoutes from './documentRoutes.js';
import questionRoutes from './questionRoutes.js';
import chatRoutes from './chatRoutes.js';

const router = express.Router();

// Mount routes
router.use('/', documentRoutes);
router.use('/', questionRoutes);
router.use('/chat', chatRoutes);

export default router;
