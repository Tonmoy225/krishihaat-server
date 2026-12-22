import { User } from '../user/user.model.js';
import { Batch } from '../batch/batch.model.js';
import { Order } from '../order/order.model.js';
import { Payment } from '../payment/payment.model.js';
import { httpError } from '../../utils/httpError.js';

export async function getAdminStats() {
  const [users] = await User.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        totalOperators: { $sum: { $cond: [{ $eq: ['$role', 'operator'] }, 1, 0] } },
        pendingOperators: {
          $sum: { $cond: [{ $and: [{ $eq: ['$role', 'operator'] }, { $ne: ['$isVerified', true] }] }, 1, 0] },
        },
      },
    },
  ]);
  const [batches] = await Batch.aggregate([{ $group: { _id: null, totalBatches: { $sum: 1 } } }]);
  const [sales] = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
  ]);

  // Chart data: crop onujayi revenue
  const revenueByCrop = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: '$cropName', revenue: { $sum: '$totalAmount' } } },
    { $sort: { revenue: -1 } },
    { $limit: 8 },
    { $project: { _id: 0, crop: '$_id', revenue: 1 } },
  ]);

  return {
    totalUsers: users?.totalUsers || 0,
    totalOperators: users?.totalOperators || 0,
    pendingOperators: users?.pendingOperators || 0,
    totalBatches: batches?.totalBatches || 0,
    totalRevenue: sales?.totalRevenue || 0,
    revenueByCrop,
  };
}

export const getUsers = (role) =>
  User.find(role ? { role: String(role) } : {})
    .select('name email image role district farmName isVerified createdAt')
    .sort({ createdAt: -1 });

export async function setVerified(id, isVerified) {
  const user = await User.findOneAndUpdate(
    { _id: id, role: 'operator' },
    { $set: { isVerified: Boolean(isVerified) } },
    { new: true }
  );
  if (!user) throw httpError(404, 'Operator not found');
  return user;
}

export const getAllBatches = (status) => Batch.find(status ? { status: String(status) } : {}).sort({ createdAt: -1 });

export async function getAllPayments(status) {
  const [payments, [valid]] = await Promise.all([
    Payment.find(status ? { status: String(status) } : {}).sort({ createdAt: -1 }),
    Payment.aggregate([
      { $match: { status: 'VALID' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);
  return { payments, totalValid: valid?.total || 0 };
}