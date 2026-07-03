const app = require('./app');
const connectDB = require('./config/db.config');
const config = require('./config/env.config');
const logger = require('./utils/logger');

// Handle Uncaught Exceptions synchronously before starting application
process.on('uncaughtException', (err) => {
  logger.error(`UNCAUGHT EXCEPTION! Shutting down server...: ${err.message}`, { stack: err.stack });
  process.exit(1);
});

// Start application server
const startServer = async () => {
  // Connect to MongoDB Atlas / Local Database
  await connectDB();

  // Start HTTP Server
  const server = app.listen(config.port, () => {
    logger.info(`===========================================================`);
    logger.info(`🚀 ELMS Backend Server running in [${config.env.toUpperCase()}] mode`);
    logger.info(`🌐 Listening on port: ${config.port}`);
    logger.info(`🔗 API Base URL: http://localhost:${config.port}${config.apiPrefix}`);
    logger.info(`📚 Swagger API Docs: http://localhost:${config.port}/api-docs`);
    logger.info(`===========================================================`);
  });

  // Handle Unhandled Promise Rejections asynchronously
  process.on('unhandledRejection', (err) => {
    logger.error(`UNHANDLED REJECTION! Shutting down server...: ${err.message}`, { stack: err.stack });
    server.close(() => {
      process.exit(1);
    });
  });
};

startServer();
