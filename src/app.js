import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import routes from './routes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_URLS || '').split(',').map((s) => s.trim()).filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // SSLCommerz form post er jonno

app.get('/', (req, res) => res.send({ message: 'KrishiHaat server is running' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

export default app;