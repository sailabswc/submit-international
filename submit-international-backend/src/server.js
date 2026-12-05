import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '127.0.0.1';

const server = app.listen(PORT, HOST, () => {
  console.log(`SubMIT International API listening at http://${HOST}:${PORT}`);
  console.log('Database is optional for Build 001.2 demo mode.');
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
