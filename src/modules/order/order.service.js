import { randomBytes } from 'crypto';
import { Order } from './order.model.js';
import { Batch } from '../batch/batch.model.js';
import { httpError } from '../../utils/httpError.js';

export async function createOrder(data, buyer) {
  const batch = await Batch.findById(data.batchId);
  if (!batch) throw httpError(404, 'Batch not found');
  if (batch.status !== 'open') throw httpError(400, 'This batch is not open for orders');
  if (new Date(batch.harvestDate) <= new Date()) throw httpError(400, 'Orders are closed, the harvest date has passed');
  if (batch.availableKg <= 0) throw httpError(400, 'This batch is sold out');

  const quantityKg = Number(data.quantityKg);
  if (!Number.isInteger(quantityKg)) throw httpError(400, 'Quantity must be a whole number');
  if (quantityKg < batch.minOrderKg) throw httpError(400, `Minimum order is ${batch.minOrderKg} kg`);
  if (quantityKg > batch.availableKg) throw httpError(400, `Only ${batch.availableKg} kg is available`);
  if (!data.buyerPhone?.trim() || !data.deliveryAddress?.trim() || !data.deliveryDistrict) {
    throw httpError(400, 'Phone, district and address are required');
  }

  // total shobsomoy server e hishab hoy, client er amount trust kori na
  return Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    buyerPhone: data.buyerPhone,
    deliveryAddress: data.deliveryAddress,
    deliveryDistrict: data.deliveryDistrict,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount: quantityKg * batch.pricePerKg + batch.deliveryCharge,
    tranId: `KH_${Date.now()}_${randomBytes(3).toString('hex')}`,
  });
}

export const getMyOrders = (email) => Order.find({ buyerEmail: email }).sort({ createdAt: -1 });

export async function getOrderByTran(tranId, email) {
  const order = await Order.findOne({ tranId, buyerEmail: email });
  if (!order) throw httpError(404, 'Order not found');
  return order;
}