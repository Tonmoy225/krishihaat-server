import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({}, { strict: false });

export const User = mongoose.model('User', userSchema, 'user');