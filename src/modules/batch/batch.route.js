import { Router } from 'express';
import {
  listBatches, getBatch, createBatch, getMyBatches, updateBatch, changeStatus, deleteBatch, getBatchOrders,
} from './batch.controller.js';
import { verifyToken, verifyOperator, requireVerified } from '../../middlewares/auth.js';

const router = Router();
const operatorOnly = [verifyToken, verifyOperator];
const verifiedOperator = [verifyToken, verifyOperator, requireVerified];

router.get('/', listBatches);
router.get('/my', operatorOnly, getMyBatches);
router.get('/:id', getBatch);
router.get('/:id/orders', operatorOnly, getBatchOrders);
router.post('/', verifiedOperator, createBatch);
router.patch('/:id', verifiedOperator, updateBatch);
router.patch('/:id/status', verifiedOperator, changeStatus);
router.delete('/:id', verifiedOperator, deleteBatch);

export default router;