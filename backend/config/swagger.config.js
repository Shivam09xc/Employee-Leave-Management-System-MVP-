const swaggerJSDoc = require('swagger-jsdoc');
const config = require('./env.config');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Employee Leave Management System API',
      version: '1.0.0',
      description: 'Production-ready RESTful API for managing employee leave applications, workflows, and role-based approvals.',
      contact: {
        name: 'Senior Full Stack Engineering Team',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}${config.apiPrefix}`,
        description: 'Local Development Server',
      },
      {
        url: `https://api-elms-mvp.onrender.com${config.apiPrefix}`,
        description: 'Production Render Deployment Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter the JWT Access Token in the format: Bearer <token>',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Look for annotations in route files
  apis: ['./routes/*.js', './controllers/*.js', './models/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
