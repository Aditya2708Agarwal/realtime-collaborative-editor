import express from 'express';
import cors from 'cors';
import http from 'http';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import apiRouter from './routes/index.js';
import { setupWebSocketServer } from './websocket/server.js';

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiRouter);
app.use(errorHandler);

setupWebSocketServer(server);

server.listen(env.PORT, () => {
  logger.info(`Server running on http://localhost:${env.PORT}`);
});

export { app, server };
