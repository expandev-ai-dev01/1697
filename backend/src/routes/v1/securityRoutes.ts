import { Router } from 'express';
import * as loginController from '@/api/v1/external/security/login/controller';

const router = Router();

// POST /api/v1/external/security/login
router.post('/login', loginController.loginHandler);

export default router;
