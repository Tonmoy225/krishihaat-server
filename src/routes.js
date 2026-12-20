import { Router } from 'express';
import cropRoutes from './modules/crop/crop.route.js';
import userRoutes from './modules/user/user.route.js';
import batchRoutes from './modules/batch/batch.route.js';
import orderRoutes from './modules/order/order.route.js';
import paymentRoutes from './modules/payment/payment.route.js';

const router = Router();

router.use('/crops', cropRoutes);
router.use('/users', userRoutes);
router.use('/batches', batchRoutes);
router.use('/orders', orderRoutes);
router.use('/payment', paymentRoutes);
router.use('/payments', paymentRoutes);

export default router;