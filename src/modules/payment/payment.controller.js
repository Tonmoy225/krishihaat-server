import * as service from './payment.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const initPayment = asyncHandler(async (req, res) => {
  res.send(await service.initPayment(req.body.orderId, req.user.email));
});