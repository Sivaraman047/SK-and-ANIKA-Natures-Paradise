import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { environment } from './config/environment.js';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.js';
import { requestIdMiddleware } from './middleware/request-id.js';
import { apiRouter } from './routes/index.js';

export const app = express();

app.disable('x-powered-by');
app.use(helmet());
const allowedOrigins = new Set(environment.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean));
app.use(cors({ origin: (requestOrigin, callback) => {
  if (!requestOrigin || allowedOrigins.has(requestOrigin)) return callback(null, true);
  return callback(new Error('Origin is not allowed by CORS'));
}, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(requestIdMiddleware);
app.use(morgan(environment.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api', (request, response) => {
  response.json({
    success: true,
    message: 'Nattu Kozhi Farm Management System API',
    data: { name: 'NKFMS', version: 'v1' },
    meta: { requestId: request.requestId, timestamp: new Date().toISOString() }
  });
});
app.use('/api', apiRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);
