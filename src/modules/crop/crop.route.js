import { Router } from 'express';
import { getCrops, createCrop, updateCrop, deleteCrop } from './crop.controller.js';

const router = Router();

router.get('/', getCrops);
router.post('/', createCrop);
router.patch('/:id', updateCrop);
router.delete('/:id', deleteCrop);

export default router;