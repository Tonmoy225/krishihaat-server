import { Router } from 'express';
import * as service from './admin.service.js';
import { verifyToken, verifyAdmin } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

// Ei router er shob route admin only
router.use(verifyToken, verifyAdmin);

router.get('/stats', asyncHandler(async (req, res) => res.send(await service.getAdminStats())));
router.get('/users', asyncHandler(async (req, res) => res.send(await service.getUsers(req.query.role))));
router.patch('/users/:id/verify', asyncHandler(async (req, res) => {
  res.send(await service.setVerified(req.params.id, req.body.isVerified));
}));
router.get('/batches', asyncHandler(async (req, res) => res.send(await service.getAllBatches(req.query.status))));
router.get('/payments', asyncHandler(async (req, res) => res.send(await service.getAllPayments(req.query.status))));

export default router;