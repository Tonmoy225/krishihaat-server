import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Crop } from '../modules/crop/crop.model.js';

const img = (text) => `https://placehold.co/600x400/e8f5e9/2e7d32?text=${encodeURIComponent(text)}`;

const crops = [
  { name: 'Himsagar Mango', category: 'Fruit', season: 'May to July', description: 'Sweet fiber-free mango from Rajshahi and Chapainawabganj.' },
  { name: 'Lychee', category: 'Fruit', season: 'May to June', description: 'Juicy Bombai and China-3 lychee from Dinajpur.' },
  { name: 'Jackfruit', category: 'Fruit', season: 'June to August', description: 'Ripe village jackfruit, picked fresh.' },
  { name: 'Chinigura Rice', category: 'Rice & Grain', season: 'November to January', description: 'Small-grain aromatic rice, great for polao.' },
  { name: 'Sundarbans Honey', category: 'Honey & Dairy', season: 'March to May', description: 'Raw honey collected from the Sundarbans.' },
  { name: 'Hilsa Fish', category: 'Fish', season: 'August to October', description: 'River hilsa, delivered on ice.' },
  { name: 'Potato', category: 'Vegetable', season: 'January to March', description: 'Fresh potato from Munshiganj and Bogura.' },
  { name: 'Turmeric', category: 'Spice', season: 'January to March', description: 'Sun-dried turmeric with deep color and aroma.' },
].map((c) => ({ ...c, image: img(c.name) }));

await connectDB();

for (const crop of crops) {
  await Crop.updateOne({ name: crop.name }, { $set: crop }, { upsert: true });
}

console.log('Crops seeded');
await mongoose.disconnect();