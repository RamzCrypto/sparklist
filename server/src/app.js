import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import logger from './middleware/logger.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import ideasRoutes from './routes/ideasRoutes.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.join(currentDir, '../../client');

const app = express();

// The logger comes first so requests with a malformed body are logged too.
app.use(logger);
app.use(express.json());
app.use(express.static(clientDir));

app.use('/api/ideas', ideasRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
