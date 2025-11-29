import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import connectDB from "./config/db.js";
import logger from "./logger/logger.js";

import authRoutes from './routes/auth.routes.js';
import dcaRoutes from './routes/dca.routes.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json())
app.use(cookieParser())

app.use(cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    credentials: true
}));

app.use(helmet())

const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
});

app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/dca', dcaRoutes);

app.get('/', (req, res) => {
    logger.info('Root endpoint accessed');
    res.json({ message: 'crypto-dca-tracker project last project NNN' });
});

app.use((req, res) => {
    res.status(404).json({ message: 'Endpoint not found' });
})

app.use((err, req, res, next) => {
    logger.error(err.message);
    res.status(500).json({error: 'Internal server error', message: err.message});
})

connectDB().then(() => {
    app.listen(port, () => {
        logger.info(`🚀 Server running at http://localhost:${port}`);
    })
})