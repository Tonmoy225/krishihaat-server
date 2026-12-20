import SSLCommerzPayment from 'sslcommerz-lts';
import { Order } from '../order/order.model.js';
import { httpError } from '../../utils/httpError.js';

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