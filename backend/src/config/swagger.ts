import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Healthcare Management API',
      version: '1.0.0',
      description: 'A comprehensive healthcare management system API for managing patients, doctors, visits, treatments, and financial records.',
      contact: {
        name: 'Healthcare API Support',
        email: 'support@healthcare-api.com'
      }
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production' 
          ? 'https://your-production-domain.com' 
          : `http://localhost:${process.env.PORT || 3001}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT access token for authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string', format: 'email' },
            fullName: { type: 'string' },
            role: { type: 'string', enum: ['PATIENT', 'DOCTOR', 'FINANCE'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Visit: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            patientId: { type: 'string' },
            doctorId: { type: 'string' },
            status: { type: 'string', enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
            scheduledAt: { type: 'string', format: 'date-time' },
            startedAt: { type: 'string', format: 'date-time', nullable: true },
            endedAt: { type: 'string', format: 'date-time', nullable: true },
            totalAmount: { type: 'number', format: 'decimal' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            patient: { $ref: '#/components/schemas/User' },
            doctor: { $ref: '#/components/schemas/User' },
            treatments: {
              type: 'array',
              items: { $ref: '#/components/schemas/Treatment' }
            }
          }
        },
        Treatment: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            visitId: { type: 'string' },
            name: { type: 'string' },
            quantity: { type: 'integer', minimum: 1 },
            unitPrice: { type: 'number', format: 'decimal', minimum: 0 },
            lineTotal: { type: 'number', format: 'decimal' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  code: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization'
      },
      {
        name: 'User',
        description: 'User profile management'
      },
      {
        name: 'Doctors',
        description: 'Doctor listing and management'
      },
      {
        name: 'Visits',
        description: 'Visit scheduling and management'
      },
      {
        name: 'Treatments',
        description: 'Treatment management within visits'
      },
      {
        name: 'Finance',
        description: 'Financial operations and reporting'
      },
      {
        name: 'Dashboard',
        description: 'Dashboard statistics and analytics'
      }
    ]
  },
  apis: ['./src/routes/*.ts'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Express): void => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Healthcare API Documentation'
  }));
};

export default specs;