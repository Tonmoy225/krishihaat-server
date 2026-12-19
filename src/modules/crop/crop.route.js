import { Router } from 'express';
import { getCrops, createCrop, updateCrop, deleteCrop } from './crop.controller.js';
import { verifyToken, verifyAdmin } from '../../middlewares/auth.js';
import { Batch } from '../batch/batch.model.js';
import { httpError } from '../../utils/httpError.js';

const router = Router();

router.get('/', getCrops);
router.post('/', verifyToken, verifyAdmin, createCrop);
router.patch('/:id', verifyToken, verifyAdmin, updateCrop);
router.delete('/:id', verifyToken, verifyAdmin, deleteCrop);

export default router;