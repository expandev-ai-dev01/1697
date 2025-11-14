import { Router } from 'express';
import { authMiddleware } from '@/middleware/authMiddleware';

const router = Router();

// Apply authentication middleware to all internal routes
router.use(authMiddleware);

// --- INTEGRATION POINT FOR INTERNAL (AUTHENTICATED) FEATURES ---
// Example: router.use('/users', userRoutes);

export default router;
