import express from 'express';
import logger from './middleware/logger.js';   
import notFound from './middleware/notFound.js';    

const app = express();               

app.use(logger);
app.use(express.json());            

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });        
});

app.use(notFound);

export default app;                