const express = require('express');
const db = require('./db');
const logger = require('./logger');

const app = express();

app.get('/health', async (req, res) => {
  try {
    // Перевірка з'єднання з базою даних (Deep health check)
    await db.raw('SELECT 1');
    res.status(200).send('OK');
  } catch (error) {
    logger.error({ message: 'DB connection failed', error: error.message });
    res.status(503).send('Service Unavailable');
  }
});

module.exports = app;
