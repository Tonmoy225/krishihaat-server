import { Crop } from './crop.model.js';

export const getCrops = (onlyActive) => Crop.find(onlyActive ? { isActive: true } : {}).sort({ name: 1 });

export const createCrop = (data) => Crop.create(data);

export const updateCrop = (id, data) => Crop.findByIdAndUpdate(id, data, { new: true, runValidators: true });

// Day 3 e ekhane check boshbe: kono batch ei crop use korle delete kora jabe na
export const deleteCrop = (id) => Crop.findByIdAndDelete(id);