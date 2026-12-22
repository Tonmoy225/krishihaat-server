import { Router } from 'express';
import { getOperatorStats } from './operator.service.js';
import { verifyToken, verifyOperator } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

router.get('/stats', verifyToken, verifyOperator, asyncHandler(async (req, res) => {
  res.send(await getOperatorStats(req.user.email));
}));

export default router;