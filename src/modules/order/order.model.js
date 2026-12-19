import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
    batchTitle: String,
    cropName: String,
    image: String,
    harvestDate: Date,
    operatorEmail: { type: String, required: true },
    farmName: String,
    buyerName: String,
    buyerEmail: { type: String, required: true },
    buyerPhone: String,
    deliveryAddress: String,
    deliveryDistrict: String,
    quantityKg: { type: Number, required: true },
    pricePerKg: Number,
    deliveryCharge: Number,
    totalAmount: Number,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'dispatched', 'delivered', 'failed', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refund_pending'], default: 'unpaid' },
    tranId: { type: String, unique: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Order = mongoose.model('Order', orderSchema);