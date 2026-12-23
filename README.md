# KrishiHaat Server

Express + MongoDB (Mongoose) API for KrishiHaat. Client repo: <client repo link>. Live API: https://krishihaat-server-omega.vercel.app/

## Modules
crop, batch, order, payment (SSLCommerz), user, operator (stats), admin, ai (Gemini). Each module has its own route, controller, service and model.

## Key Features
- JWT verification (BetterAuth JWKS) with verifyToken, verifyUser, verifyOperator, verifyAdmin
- Batch search, filter, sort and pagination on the server
- SSLCommerz init, validation and atomic stock update (no overselling)
- MongoDB aggregation for operator and admin stats
- Gemini chatbot with system instruction and real batch data

## npm Packages
express, mongoose, cors, dotenv, jose, sslcommerz-lts, @google/genai, nodemon

## Environment Variables (.env)
PORT, MONGODB_URI, CLIENT_URLS, CLIENT_URL, SERVER_URL, AUTH_JWKS_URL, SSLCZ_STORE_ID, SSLCZ_STORE_PASSWORD, SSLCZ_IS_LIVE, GEMINI_API_KEY, GEMINI_MODEL

## Run Locally
npm install, npm run seed:all (client must be running), npm run dev