import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Crop } from '../modules/crop/crop.model.js';

const crops = [
  {
    name: 'Himsagar Mango',
    category: 'Fruit',
    season: 'May to July',
    description: 'Sweet fiber-free mango from Rajshahi and Chapainawabganj.',
    image: 'https://i.ibb.co/xKtkkX7X/Mango.jpg',
  },
  {
    name: 'Lychee',
    category: 'Fruit',
    season: 'May to June',
    description: 'Juicy Bombai and China-3 lychee from Dinajpur.',
    image: 'https://i.ibb.co/xSBFNhtc/lichi.jpg',
  },
  {
    name: 'Jackfruit',
    category: 'Fruit',
    season: 'June to August',
    description: 'Ripe village jackfruit, picked fresh.',
    image: 'https://i.ibb.co/q3c0qkP0/Jackfriut.jpg',
  },
  {
    name: 'Chinigura Rice',
    category: 'Rice & Grain',
    season: 'November to January',
    description: 'Small-grain aromatic rice, great for polao.',
    image: 'https://i.ibb.co/3my62NvL/chinigura-chal.jpg',
  },
  {
    name: 'Sundarbans Honey',
    category: 'Honey & Dairy',
    season: 'March to May',
    description: 'Raw honey collected from the Sundarbans.',
    image: 'https://i.ibb.co/1GZ0xZtd/sundorban-modhu.jpg',
  },
  {
    name: 'Hilsa Fish',
    category: 'Fish',
    season: 'August to October',
    description: 'River hilsa, delivered on ice.',
    image: 'https://i.ibb.co/TBJc4Pfg/hilsha-ilish.jpg',
  },
  {
    name: 'Potato',
    category: 'Vegetable',
    season: 'January to March',
    description: 'Fresh potato from Munshiganj and Bogura.',
    image: 'https://i.ibb.co/8hRZ1H1/potato.jpg',
  },
  {
    name: 'Turmeric',
    category: 'Spice',
    season: 'January to March',
    description: 'Sun-dried turmeric with deep color and aroma.',
    image: 'https://i.ibb.co/Pv6Kms9Z/termanic-holud.jpg',
  },
];

await connectDB();

for (const crop of crops) {
  await Crop.updateOne({ name: crop.name }, { $set: crop }, { upsert: true });
}

console.log('Crops seeded');
await mongoose.disconnect();