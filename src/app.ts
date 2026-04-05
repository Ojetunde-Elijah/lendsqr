import express from 'express';
// import routes later

import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

app.use(express.json());

app.use('/api', routes);

app.use(errorHandler);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

export default app;
