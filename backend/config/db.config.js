const mongoose = require('mongoose');
const config = require('./env.config');
const logger = require('../utils/logger');

/**
 * Connect to MongoDB cluster using Mongoose ODM.
 * Configured with event listeners for monitoring connection health.
 */
const connectDB = async () => {
  try {
    // Mongoose connection options (connection pooling, timeouts)
    const options = {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    const conn = await mongoose.connect(config.db.uri, options);
    logger.info(`MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    // In local dev without DB running, we log a warning instead of crashing immediately if we want tests to run
    if (config.env === 'production') {
      process.exit(1);
    }
  }
};

// Monitor MongoDB connection events
mongoose.connection.on('connected', () => {
  logger.debug('Mongoose connection established.');
});

mongoose.connection.on('error', (err) => {
  logger.error(`Mongoose connection error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('Mongoose connection disconnected.');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  logger.info('Mongoose connection closed due to application termination (SIGINT).');
  process.exit(0);
});

module.exports = connectDB;
