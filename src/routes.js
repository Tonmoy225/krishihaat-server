import { Router } from 'express';
import cropRoutes from './modules/crop/crop.route.js';
import userRoutes from './modules/user/user.route.js';
import batchRoutes from './modules/batch/batch.route.js';

const router = Router();

router.use('/crops', cropRoutes);
router.use('/users', userRoutes);
router.use('/batches', batchRoutes);

export default router;