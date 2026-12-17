import { Router } from 'express';
import cropRoutes from './modules/crop/crop.route.js';

const router = Router();

router.use('/crops', cropRoutes);

export default router;