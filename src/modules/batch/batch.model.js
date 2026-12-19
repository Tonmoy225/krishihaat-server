import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema(
  {
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
    cropName: { type: String, required: true },
    category: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    district: { type: String, required: true },
    harvestDate: { type: Date, required: true },
    totalKg: { type: Number, required: true, min: 1 },
    availableKg: { type: Number, required: true, min: 0 },
    pricePerKg: { type: Number, required: true, min: 1 },
    minOrderKg: { type: Number, required: true, min: 1 },
    deliveryCharge: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['open', 'dispatched', 'delivered', 'cancelled'], default: 'open' },
    operatorName: { type: String, required: true },
    operatorEmail: { type: String, required: true },
    farmName: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Batch = mongoose.model('Batch', batchSchema);