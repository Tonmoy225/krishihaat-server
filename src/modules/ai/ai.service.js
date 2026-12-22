import { GoogleGenAI } from '@google/genai';
import { Batch } from '../batch/batch.model.js';
import { Crop } from '../crop/crop.model.js';
import { httpError } from '../../utils/httpError.js';

const getAi = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function buildInstruction() {
  const [batches, crops] = await Promise.all([
    Batch.find({ status: 'open', availableKg: { $gt: 0 } }).sort({ harvestDate: 1 }).limit(20),
    Crop.find({ isActive: true }),
  ]);

  const batchLines = batches.map(
    (b) =>
      `- id ${b._id}: ${b.title} | crop ${b.cropName} | ${b.district} | BDT ${b.pricePerKg}/kg | ${b.availableKg} kg left | min ${b.minOrderKg} kg | delivery BDT ${b.deliveryCharge} | harvest ${b.harvestDate.toISOString().slice(0, 10)}`
  );

  return [
    'You are Harvest Assistant for KrishiHaat, a farm-to-home harvest pre-order platform in Bangladesh.',
    'Help buyers choose harvest batches, and answer short questions about the listed crops, storage and simple recipes.',
    'Reply in the same language the buyer uses (English or Bangla). Keep answers short and friendly.',
    'Recommend ONLY batches from the list below. Never invent batches, prices or kg.',
    'When you recommend a batch, write its title and the path /batches/<id> on its own line.',
    'If nothing in the list fits, say so politely. If the question is not about food, farming or KrishiHaat, politely say you can only help with KrishiHaat.',
    '',
    `Crops on the platform: ${crops.map((c) => c.name).join(', ')}`,
    'Open batches right now:',
    batchLines.length ? batchLines.join('\n') : '- none',
  ].join('\n');
}

export async function chat(messages) {
  if (!Array.isArray(messages) || messages.length === 0) throw httpError(400, 'Message is required');

  // shudhu shesh 10 ta message, ar proti message e 500 character porjonto
  const contents = messages.slice(-10).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.text || '').slice(0, 500) }],
  }));
  if (contents[contents.length - 1].role !== 'user') throw httpError(400, 'Last message must be from the user');

  try {
    const response = await getAi().models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-flash-latest',
      contents,
      config: { systemInstruction: await buildInstruction() },
    });
    return { reply: response.text || 'Sorry, I could not think of an answer. Please try again.' };
  } catch (err) {
    console.error('Gemini error:', err.message);
    if (err.status === 429) throw httpError(429, 'The AI is busy right now (free limit reached). Please try again in a minute.');
    throw httpError(502, 'The AI assistant is not available right now. Please try again later.');
  }
}