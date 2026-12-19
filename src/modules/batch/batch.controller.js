import * as service from './batch.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const listBatches = asyncHandler(async (req, res) => res.send(await service.listBatches(req.query)));

export const getBatch = asyncHandler(async (req, res) => res.send(await service.getBatch(req.params.id)));

export const createBatch = asyncHandler(async (req, res) => {
  res.status(201).send(await service.createBatch(req.body, req.dbUser));
});
export const getMyBatches = asyncHandler(async (req, res) => res.send(await service.getMyBatches(req.user.email)));

export const updateBatch = asyncHandler(async (req, res) => {
  res.send(await service.updateBatch(req.params.id, req.user.email, req.body));
});

export const changeStatus = asyncHandler(async (req, res) => {
  res.send(await service.changeStatus(req.params.id, req.user.email, req.body.status));
});

export const deleteBatch = asyncHandler(async (req, res) => {
  await service.deleteBatch(req.params.id, req.user.email);
  res.send({ message: 'Batch deleted' });
});

export const getBatchOrders = asyncHandler(async (req, res) => {
  res.send(await service.getBatchOrders(req.params.id, req.user.email));
});