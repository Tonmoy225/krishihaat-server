import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Batch } from '../modules/batch/batch.model.js';
import { Order } from '../modules/order/order.model.js';
import { Payment } from '../modules/payment/payment.model.js';

const buyers = [
  { name: 'Nusrat Jahan', email: 'buyer1@krishihaat.demo', phone: '01700000004', district: 'Dhaka', address: 'House 12, Road 5, Dhanmondi' },
  { name: 'Tanvir Ahmed', email: 'buyer2@krishihaat.demo', phone: '01700000005', district: 'Chattogram', address: 'Flat 3B, GEC Circle' },
];

// [batch title, [[buyer index, kg], ...]]
const plan = [
  ['Rajshahi Himsagar Mango, early harvest', [[0, 300], [1, 250]]],
  ['Dinajpur Bombai Lychee', [[0, 180], [1, 100]]],
  ['Naogaon Chinigura Aromatic Rice', [[0, 500], [1, 300]]],
  ['Sundarbans Wild Honey', [[0, 200], [1, 100]]],
  ['Padma Hilsa, fresh catch', [[1, 160], [0, 100]]],
  ['Munshiganj Cold-Storage Potato', [[0, 600], [1, 300]]],
  ['Khulna Spring Flow Honey', [[1, 70]]],
  ['Jashore Himsagar Farm Lot', [[0, 800], [1, 500]]],
  ['Dinajpur Early Lychee Lot', [[0, 300], [1, 200]]],
  ['Barguna Hilsa Lot (storm)', [[0, 20], [1, 30]]],
];

// batch status onujayi order status
const orderState = {
  open: ['confirmed', 'paid'],
  dispatched: ['dispatched', 'paid'],
  delivered: ['delivered', 'paid'],
  cancelled: ['cancelled', 'refund_pending'],
};

let count = 0;

async function addOrder(batch, buyer, kg, status, paymentStatus, paymentResult) {
  count += 1;
  const order = await Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    buyerPhone: buyer.phone,
    deliveryAddress: buyer.address,
    deliveryDistrict: buyer.district,
    quantityKg: kg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount: kg * batch.pricePerKg + batch.deliveryCharge,
    status,
    paymentStatus,
    tranId: `SEED_${Date.now()}_${count}`,
  });
  await Payment.create({
    orderId: order._id,
    batchId: batch._id,
    tranId: order.tranId,
    valId: paymentResult === 'VALID' ? `SEEDVAL${count}` : '',
    amount: order.totalAmount,
    status: paymentResult,
    cardType: count % 2 ? 'bKash' : 'VISA',
    buyerEmail: buyer.email,
    operatorEmail: batch.operatorEmail,
    cropName: batch.cropName,
  });
}

await connectDB();
const emails = buyers.map((b) => b.email);
await Order.deleteMany({ buyerEmail: { $in: emails } });
await Payment.deleteMany({ buyerEmail: { $in: emails } });

for (const [title, items] of plan) {
  const batch = await Batch.findOne({ title });
  if (!batch) {
    console.log(`Batch missing: ${title}. Run npm run seed:batches first`);
    continue;
  }
  await Batch.updateOne({ _id: batch._id }, { availableKg: batch.totalKg });
  const [status, paymentStatus] = orderState[batch.status];

  for (const [buyerIndex, kg] of items) {
    await addOrder(batch, buyers[buyerIndex], kg, status, paymentStatus, 'VALID');
    await Batch.updateOne({ _id: batch._id }, { $inc: { availableKg: -kg } });
  }
}

// Transaction page e FAILED ar CANCELLED row dekhanor jonno
const sample = await Batch.findOne({ title: plan[0][0] });
if (sample) {
  await addOrder(sample, buyers[0], 10, 'failed', 'unpaid', 'FAILED');
  await addOrder(sample, buyers[1], 10, 'failed', 'unpaid', 'CANCELLED');
}

console.log('Orders and payments seeded');
await mongoose.disconnect();