const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');

const config = require('./config/env.config');
const swaggerSpec = require('./config/swagger.config');
const logger = require('./utils/logger');
const AppError = require('./utils/appError');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');

const app = express();

// 1. Security Headers (Helmet)
app.use(
  helmet({
    contentSecurityPolicy: false, // Disabled for local Swagger UI script execution
    crossOriginEmbedderPolicy: false,
  })
);

// 2. CORS Configuration
const corsOptions = {
  origin: config.env === 'production' ? [config.clientUrl] : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true, // Allow cookies and authorization headers
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// 3. Request Logging (Morgan -> Winston)
const morganFormat = config.env === 'production' ? 'combined' : 'dev';
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  })
);

// 4. Rate Limiting for DDoS & Brute Force Prevention
const limiter = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    error: 'TooManyRequests',
    message: 'Too many requests from this IP address. Please try again after 15 minutes.',
    timestamp: new Date().toISOString(),
  },
});
app.use('/api', limiter);

// 5. Body & Cookie Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// 6. OpenAPI / Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'ELMS API Documentation',
}));

// 7. Mount API Routes
app.use(config.apiPrefix, apiRoutes);

// 8. 404 Handler for undefined routes
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find route ${req.method} ${req.originalUrl} on this server.`, 404));
});

// 9. Global Error Handling Middleware
app.use(errorHandler);

module.exports = app;
