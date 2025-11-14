import { Router } from 'express';
import securityRoutes from './securityRoutes';

const router = Router();

// --- INTEGRATION POINT FOR EXTERNAL (PUBLIC) FEATURES ---
router.use('/security', securityRoutes);

export default router;
