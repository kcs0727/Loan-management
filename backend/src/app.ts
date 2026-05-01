import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { router } from './routes';
import { errorHandler, notFound } from './middleware/error';
import { env } from './config/env';

export function createApp() {
    const app = express();

    const allowedOrigins = (env.corsOrigin || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    app.use(
        cors({
            origin: (requestOrigin, callback) => {
                if (!requestOrigin) return callback(null, true);
                if (allowedOrigins.includes('*')) return callback(null, true);
                if (allowedOrigins.length === 0 || allowedOrigins.includes(requestOrigin)) {
                    return callback(null, true);
                }
                return callback(new Error('CORS not allowed'));
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
            optionsSuccessStatus: 204
        })
    );

    app.use(express.json({ limit: '2mb' }));
    app.use(cookieParser());

    app.get('/health', (_request, response) => {
        response.json({ ok: true });
    });

    app.use('/api', router);
    app.get("/", (req, res) => {
        res.send("it is working");
    })
    
    app.use(notFound);
    app.use(errorHandler);

    return app;
}
