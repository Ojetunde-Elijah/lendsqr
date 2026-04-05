import app from './app';
import config from './config';
import db from './db';

const startServer = async () => {
  try {
    // Test database connection
    await db.raw('SELECT 1');
    console.log('Database connection successful');

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

startServer();
