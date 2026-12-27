import path from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';
import logger from './middleware/logger.js';   
import notFound from './middleware/notFound.js';    
import errorHandler from './middleware/errorHandler.js';
import gamesRouter from './routes/games.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.resolve(__dirname, '../../client/dist')

const app = express();               

app.use(logger);
app.use(express.json());            
app.use(express.static(clientDist));

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });        
});

app.use('/api/games', gamesRouter);
app.use(notFound);
app.use(errorHandler);

export default app;                