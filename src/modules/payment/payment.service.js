import SSLCommerzPayment from 'sslcommerz-lts';
import { Order } from '../order/order.model.js';
import { httpError } from '../../utils/httpError.js';

import { Batch } from '../batch/batch.model.js';
import { Payment } from './payment.model.js';

const getSslcz = () =>
  new SSLCommerzPayment(process.env.SSLCZ_STORE_ID, process.env.SSLCZ_STORE_PASSWORD, process.env.SSLCZ_IS_LIVE === 'true');

export async function initPayment(orderId, email) {
  const order = await Order.findOne({ _id: orderId, buyerEmail: email });
  if (!order) throw httpError(404, 'Order not found');
  if (order.status !== 'pending') throw httpError(400, 'This order is already processed');

  const base = `${process.env.SERVER_URL}/api/payment`;
  const response = await getSslcz().init({
    total_amount: order.totalAmount,
    currency: 'BDT',
    tran_id: order.tranId,
    success_url: `${base}/success/${order.tranId}`,
    fail_url: `${base}/fail/${order.tranId}`,
    cancel_url: `${base}/cancel/${order.tranId}`,
    shipping_method: 'Courier',
    product_name: order.batchTitle,
    product_category: 'Farm Produce',
    product_profile: 'general',
    cus_name: order.buyerName,
    cus_email: order.buyerEmail,
    cus_add1: order.deliveryAddress,
    cus_city: order.deliveryDistrict,
    cus_state: order.deliveryDistrict,
    cus_postcode: '1000',
    cus_country: 'Bangladesh',
    cus_phone: order.buyerPhone,
    ship_name: order.buyerName,
    ship_add1: order.deliveryAddress,
    ship_city: order.deliveryDistrict,
    ship_state: order.deliveryDistrict,
    ship_postcode: '1000',
    ship_country: 'Bangladesh',
  });

  if (!response?.GatewayPageURL) throw httpError(502, 'Could not start the payment. Please try again.');
  return { url: response.GatewayPageURL };
}

const clientUrl = (path) => `${process.env.CLIENT_URL}${path}`;

const paymentFields = (order) => ({
  orderId: order._id,
  batchId: order.batchId,
  tranId: order.tranId,
  amount: order.totalAmount,
  buyerEmail: order.buyerEmail,
  operatorEmail: order.operatorEmail,
  cropName: order.cropName,
});

// fail ba cancel: order failed, ar payment record save
async function recordFailure(tranId, status) {
  const order = await Order.findOne({ tranId });
  if (!order) return null;
  const changed = await Order.updateOne({ tranId, status: 'pending' }, { status: 'failed' });
  if (changed.modifiedCount) await Payment.create({ ...paymentFields(order), status });
  return order;
}

export async function handleFail(tranId, status) {
  const order = await recordFailure(tranId, status);
  const page = status === 'CANCELLED' ? 'cancel' : 'fail';
  return clientUrl(`/payment/${page}${order ? `?batch=${order.batchId}` : ''}`);
}

export async function handleSuccess(tranId, body = {}) {
  const order = await Order.findOne({ tranId });
  if (!order) return clientUrl('/payment/fail');

  // SSLCommerz Validation API. Amount ar tran_id mile kina dekhi
  const validation = await getSslcz().validate({ val_id: body.val_id });
  const valid =
    ['VALID', 'VALIDATED'].includes(validation?.status) &&
    validation.tran_id === tranId &&
    Math.abs(Number(validation.amount) - order.totalAmount) < 0.01;

  if (!valid) {
    await recordFailure(tranId, 'FAILED');
    return clientUrl(`/payment/fail?batch=${order.batchId}`);
  }

  // Ekbar-i process hobe. Page refresh dile double kaj hobe na
  const claimed = await Order.findOneAndUpdate(
    { tranId, status: 'pending' },
    { status: 'confirmed', paymentStatus: 'paid' },
    { new: true }
  );

  if (claimed) {
    await Payment.create({ ...paymentFields(order), status: 'VALID', valId: body.val_id, cardType: validation.card_type });

    // Challenge 4: ek atomic update, availableKg kokhono 0 er niche jabe na
    const updated = await Batch.findOneAndUpdate(
      { _id: order.batchId, status: 'open', availableKg: { $gte: order.quantityKg } },
      { $inc: { availableKg: -order.quantityKg } },
      { new: true }
    );
    if (!updated) {
      await Order.updateOne({ _id: order._id }, { status: 'cancelled', paymentStatus: 'refund_pending' });
    }
  }
  return clientUrl(`/payment/success?tranId=${tranId}`);
}

export const getMyPayments = (email) => Payment.find({ buyerEmail: email }).sort({ createdAt: -1 });