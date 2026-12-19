import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Crop } from '../modules/crop/crop.model.js';
import { Batch } from '../modules/batch/batch.model.js';

const operators = [
  { operatorName: 'Rahim Uddin', operatorEmail: 'barind@krishihaat.demo', farmName: 'Barind Mango Growers' },
  { operatorName: 'Karim Hossain', operatorEmail: 'sundarban@krishihaat.demo', farmName: 'Sundarban Harvest Collective' },
];

const day = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

// [crop, title, district, harvest in days, total, available, price, minOrder, delivery, status, operator]
const rows = [
  ['Himsagar Mango', 'Rajshahi Himsagar Mango, early harvest', 'Rajshahi', 20, 2000, 1450, 120, 5, 80, 'open', 0],
  ['Himsagar Mango', 'Chapainawabganj Himsagar Premium Lot', 'Chapainawabganj', 25, 1000, 1000, 135, 10, 100, 'open', 0],
  ['Lychee', 'Dinajpur Bombai Lychee', 'Dinajpur', 15, 800, 520, 180, 5, 80, 'open', 0],
  ['Jackfruit', 'Gazipur Village Jackfruit', 'Gazipur', 30, 600, 600, 45, 10, 120, 'open', 0],
  ['Chinigura Rice', 'Naogaon Chinigura Aromatic Rice', 'Naogaon', 40, 3000, 2200, 115, 20, 120, 'open', 0],
  ['Sundarbans Honey', 'Sundarbans Wild Honey', 'Satkhira', 12, 300, 0, 650, 2, 100, 'open', 1],
  ['Hilsa Fish', 'Padma Hilsa, fresh catch', 'Chandpur', 10, 400, 140, 1400, 2, 150, 'open', 1],
  ['Potato', 'Munshiganj Cold-Storage Potato', 'Munshiganj', 35, 5000, 4100, 32, 25, 150, 'open', 0],
  ['Turmeric', 'Rangpur Sun-Dried Turmeric', 'Rangpur', 45, 700, 700, 210, 5, 100, 'open', 1],
  ['Chinigura Rice', 'Bogura Aman Chinigura Rice', 'Bogura', 50, 2500, 2500, 110, 20, 120, 'open', 0],
  ['Sundarbans Honey', 'Khulna Spring Flow Honey', 'Khulna', 18, 250, 180, 620, 2, 100, 'open', 1],
  ['Himsagar Mango', 'Jashore Himsagar Farm Lot', 'Jashore', -2, 1500, 200, 118, 5, 80, 'dispatched', 0],
  ['Lychee', 'Dinajpur Early Lychee Lot', 'Dinajpur', -20, 500, 0, 170, 5, 80, 'delivered', 0],
  ['Hilsa Fish', 'Barguna Hilsa Lot (storm)', 'Barguna', 5, 300, 300, 1350, 2, 150, 'cancelled', 1],
];

await connectDB();
await Batch.deleteMany({ operatorEmail: { $in: operators.map((o) => o.operatorEmail) } });

for (const [cropName, title, district, days, total, available, price, min, delivery, status, op] of rows) {
  const crop = await Crop.findOne({ name: cropName });
  if (!crop) {
    console.log(`Crop missing: ${cropName}. Run npm run seed first`);
    continue;
  }
  await Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title,
    description: `${title}. Grown by ${operators[op].farmName}, picked on the harvest day and packed for city delivery.`,
    image: crop.image,
    district,
    harvestDate: day(days),
    totalKg: total,
    availableKg: available,
    pricePerKg: price,
    minOrderKg: min,
    deliveryCharge: delivery,
    status,
    ...operators[op],
  });
}

console.log('Demo batches seeded');
await mongoose.disconnect();