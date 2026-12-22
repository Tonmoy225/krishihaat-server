import { Router } from 'express';
import * as service from './ai.service.js';
import { verifyToken, verifyUser } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

router.post('/chat', verifyToken, verifyUser, asyncHandler(async (req, res) => {
  res.send(await service.chat(req.body.messages));
}));

export default router;