import { Router } from 'express';
import { initPayment } from './payment.controller.js';
import { verifyToken, verifyUser } from '../../middlewares/auth.js';

const router = Router();

router.post('/init', verifyToken, verifyUser, initPayment);

export default router;