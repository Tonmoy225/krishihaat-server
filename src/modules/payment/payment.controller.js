import * as service from './payment.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const initPayment = asyncHandler(async (req, res) => {
  res.send(await service.initPayment(req.body.orderId, req.user.email));
});

// Ei route gulo browser redirect, tai error hole JSON na dekhiye fail page e pathai
const safeRedirect = (handler) => async (req, res) => {
  try {
    res.redirect(await handler(req));
  } catch (err) {
    console.error(err);
    res.redirect(`${process.env.CLIENT_URL}/payment/fail`);
  }
};

export const success = safeRedirect((req) => service.handleSuccess(req.params.tranId, req.body));
export const fail = safeRedirect((req) => service.handleFail(req.params.tranId, 'FAILED'));
export const cancel = safeRedirect((req) => service.handleFail(req.params.tranId, 'CANCELLED'));

export const getMyPayments = asyncHandler(async (req, res) => res.send(await service.getMyPayments(req.user.email)));