import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth.js';
import { User } from './user.model.js';

const router = Router();

router.get('/me', verifyToken, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.user.email }).select('name email role isVerified');
    res.send(user);
  } catch (err) {
    next(err);
  }
});

export default router;