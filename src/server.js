require('dotenv').config();
const app = require('./app');
const db = require('./db');
const logger = require('./logger');

const PORT = 8080;

let server;

async function start() {
  try {
    // Автоматичне застосування міграцій при старті
    logger.info({ message: 'Running database migrations...' });
    await db.migrate.latest();
    logger.info({ message: 'Database migrations completed successfully' });

    server = app.listen(PORT, () => {
      logger.info({ message: `Server listening on port ${PORT}` });
    });
  } catch (error) {
    logger.error({ message: 'Failed to start server', error: error.message });
    process.exit(1);
  }
}

start();

// Graceful Shutdown
const shutdown = () => {
  logger.info({ message: 'SIGTERM received. Starting graceful shutdown...' });
  
  if (server) {
    server.close(async () => {
      logger.info({ message: 'HTTP server closed. Finishing process...' });
      try {
        await db.destroy();
        logger.info({ message: 'Database connections closed.' });
        process.exit(0);
      } catch (err) {
        logger.error({ message: 'Error during database disconnection', error: err.message });
        process.exit(1);
      }
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
