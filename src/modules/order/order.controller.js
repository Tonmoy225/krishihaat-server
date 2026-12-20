import * as service from './order.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const createOrder = asyncHandler(async (req, res) => {
  res.status(201).send(await service.createOrder(req.body, req.dbUser));
});

export const getMyOrders = asyncHandler(async (req, res) => res.send(await service.getMyOrders(req.user.email)));

export const getOrderByTran = asyncHandler(async (req, res) => {
  res.send(await service.getOrderByTran(req.params.tranId, req.user.email));
});