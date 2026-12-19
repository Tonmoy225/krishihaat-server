import * as cropService from './crop.service.js';

export async function getCrops(req, res, next) {
  try {
    const crops = await cropService.getCrops(req.query.active === 'true');
    res.send(crops);
  } catch (err) {
    next(err);
  }
}

export async function createCrop(req, res, next) {
  try {
    const crop = await cropService.createCrop(req.body);
    res.status(201).send(crop);
  } catch (err) {
    next(err);
  }
}

export async function updateCrop(req, res, next) {
  try {
    const crop = await cropService.updateCrop(req.params.id, req.body);
    if (!crop) return res.status(404).send({ message: 'Crop not found' });
    res.send(crop);
  } catch (err) {
    next(err);
  }
}

export async function deleteCrop(id) {
  if (await Batch.exists({ cropId: id })) {
    throw httpError(409, 'This crop is used by a batch. Deactivate it instead.');
  }
  return Crop.findByIdAndDelete(id);
}