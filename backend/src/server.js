import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import api from './routes/api.js';
import { handlePaymentWebhook } from './controllers/paymentWebhookController.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

// Razorpay webhook: raw body is required for signature verification.
// This route MUST be registered before express.json().
app.post(
    '/api/payments/webhook',
    express.raw({ type: 'application/json', limit: '1mb' }),
    handlePaymentWebhook
);

// Normal API JSON parser
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'ApnaParking API',
        environment: process.env.NODE_ENV || 'development'
    });
});

app.use('/api', api);

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`ApnaParking API running at http://localhost:${port}`);
});