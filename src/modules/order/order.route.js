import { Router } from 'express';
import { createOrder, getMyOrders, getOrderByTran } from './order.controller.js';
import { verifyToken, verifyUser } from '../../middlewares/auth.js';

const router = Router();

router.post('/', verifyToken, verifyUser, createOrder);
router.get('/my', verifyToken, verifyUser, getMyOrders);
router.get('/tran/:tranId', verifyToken, verifyUser, getOrderByTran);

export default router;