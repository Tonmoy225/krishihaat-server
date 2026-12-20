import { Router } from 'express';
import { initPayment, success, fail, cancel, getMyPayments } from './payment.controller.js';
import { verifyToken, verifyUser } from '../../middlewares/auth.js';

const router = Router();

router.post('/init', verifyToken, verifyUser, initPayment);
router.post('/success/:tranId', success);
router.post('/fail/:tranId', fail);
router.post('/cancel/:tranId', cancel);
router.get('/my', verifyToken, verifyUser, getMyPayments);

export default router;