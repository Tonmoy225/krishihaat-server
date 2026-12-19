import { Batch } from './batch.model.js';
import { Crop } from '../crop/crop.model.js';
import { httpError } from '../../utils/httpError.js';

import { Order } from '../order/order.model.js';

const sorts = {
  'price-asc': { pricePerKg: 1 },
  'price-desc': { pricePerKg: -1 },
  'harvest-soon': { harvestDate: 1 },
};

// Challenge 1 + 3: search, filter, sort, pagination shob server e
export async function listBatches(q) {
  const filter = { status: 'open' };

  // special character bad diye nilam, jate regex vange na
  const search = String(q.search || '').trim().replace(/[^\\p{L}\\p{N} ]/gu, '');
  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ title: regex }, { cropName: regex }];
  }
  if (q.category) filter.category = String(q.category);
  if (q.district) filter.district = String(q.district);
  if (q.available === 'true') filter.availableKg = { $gt: 0 };

  const page = Math.max(1, Number(q.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(q.limit) || 9));

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .sort(sorts[q.sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Batch.countDocuments(filter),
  ]);

  return { batches, total, page, totalPages: Math.ceil(total / limit) };
}

export async function getBatch(id) {
  const batch = await Batch.findById(id);
  if (!batch) throw httpError(404, 'Batch not found');
  return batch;
}

export function validateBatchData(d, checkDate) {
  if (!Number.isInteger(Number(d.totalKg)) || Number(d.totalKg) < 1) throw httpError(400, 'Total kg must be a whole number');
  if (!Number.isInteger(Number(d.minOrderKg)) || Number(d.minOrderKg) < 1) throw httpError(400, 'Minimum order must be a whole number');
  if (!(Number(d.pricePerKg) > 0)) throw httpError(400, 'Price per kg must be positive');
  if (!(Number(d.deliveryCharge || 0) >= 0)) throw httpError(400, 'Delivery charge cannot be negative');
  if (Number(d.minOrderKg) > Number(d.totalKg)) throw httpError(400, 'Minimum order cannot be more than total kg');
  if (checkDate && (!d.harvestDate || new Date(d.harvestDate) <= new Date())) {
    throw httpError(400, 'Harvest date must be in the future');
  }
}

export async function createBatch(data, operator) {
  validateBatchData(data, true);
  const crop = await Crop.findById(data.cropId);
  if (!crop || !crop.isActive) throw httpError(400, 'Please select an active crop');

  return Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title: data.title,
    description: data.description,
    image: data.image,
    district: data.district,
    harvestDate: data.harvestDate,
    totalKg: Number(data.totalKg),
    availableKg: Number(data.totalKg),
    pricePerKg: Number(data.pricePerKg),
    minOrderKg: Number(data.minOrderKg),
    deliveryCharge: Number(data.deliveryCharge || 0),
    operatorName: operator.name,
    operatorEmail: operator.email,
    farmName: operator.farmName,
  });
}
async function getOwnBatch(id, email) {
  const batch = await getBatch(id);
  if (batch.operatorEmail !== email) throw httpError(403, 'This is not your batch');
  return batch;
}

export const getMyBatches = (email) => Batch.find({ operatorEmail: email }).sort({ createdAt: -1 });

const editable = ['title', 'description', 'image', 'district', 'harvestDate', 'pricePerKg', 'minOrderKg', 'deliveryCharge'];

export async function updateBatch(id, email, data) {
  const batch = await getOwnBatch(id, email);
  if (batch.status !== 'open') throw httpError(400, 'Only open batches can be edited');

  const changes = {};
  for (const key of editable) {
    if (data[key] !== undefined) changes[key] = data[key];
  }
  const newTotal = Number(data.totalKg ?? batch.totalKg);
  validateBatchData({ ...batch.toObject(), ...changes, totalKg: newTotal }, false);

  // totalKg ar availableKg ek shathe atomic update. Beshi sold hoye thakle update hobe na
  const delta = newTotal - batch.totalKg;
  const updated = await Batch.findOneAndUpdate(
    { _id: id, status: 'open', availableKg: { $gte: Math.max(0, -delta) } },
    { $set: changes, $inc: { totalKg: delta, availableKg: delta } },
    { new: true, runValidators: true }
  );
  if (!updated) throw httpError(400, 'Total kg cannot be lower than the kg already sold');
  return updated;
}

export async function deleteBatch(id, email) {
  const batch = await getOwnBatch(id, email);
  const hasPaid = await Order.exists({ batchId: id, paymentStatus: { $in: ['paid', 'refund_pending'] } });
  if (hasPaid) throw httpError(400, 'This batch has paid orders, so it cannot be deleted');
  await batch.deleteOne();
}

const transitions = { open: ['dispatched', 'cancelled'], dispatched: ['delivered'] };

export async function changeStatus(id, email, next) {
  const batch = await getOwnBatch(id, email);
  if (!transitions[batch.status]?.includes(next)) {
    throw httpError(400, `Cannot change status from ${batch.status} to ${next}`);
  }

  const updated = await Batch.findOneAndUpdate({ _id: id, status: batch.status }, { status: next }, { new: true });
  if (!updated) throw httpError(409, 'Batch status changed, please refresh');

  if (next === 'dispatched') await Order.updateMany({ batchId: id, status: 'confirmed' }, { status: 'dispatched' });
  if (next === 'delivered') await Order.updateMany({ batchId: id, status: 'dispatched' }, { status: 'delivered' });
  if (next === 'cancelled') {
    await Order.updateMany({ batchId: id, status: 'confirmed' }, { status: 'cancelled', paymentStatus: 'refund_pending' });
  }
  return updated;
}

export async function getBatchOrders(id, email) {
  const batch = await getOwnBatch(id, email);
  const orders = await Order.find({ batchId: id, paymentStatus: { $in: ['paid', 'refund_pending'] } }).sort({ createdAt: -1 });
  const revenue = orders.filter((o) => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.totalAmount, 0);

  return {
    batch,
    orders,
    summary: {
      totalOrders: orders.length,
      totalKgSold: batch.totalKg - batch.availableKg,
      kgLeft: batch.availableKg,
      revenue,
    },
  };
}