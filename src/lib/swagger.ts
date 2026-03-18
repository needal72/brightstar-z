/**
 * Swagger/OpenAPI Configuration
 * API documentation for BrightStar-Z
 */

import swaggerJsdoc from 'swagger-jsdoc'

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.1.0',
    info: {
      title: 'BrightStar-Z API',
      version: '1.0.0',
      description: 'AI-powered B2B Sales Dashboard API for BrightStar Technologies - Marine Engineering Solutions',
      contact: {
        name: 'BrightStar Technologies',
        email: 'api@brightstar.bh',
        url: 'https://brightstar-z.com',
      },
      license: {
        name: 'Proprietary',
        url: 'https://brightstar-z.com/license',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://brightstar-z.vercel.app',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Clerk authentication token',
        },
      },
      schemas: {
        Lead: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Unique lead identifier' },
            companyName: { type: 'string', description: 'Company name' },
            contactName: { type: 'string', description: 'Contact person name' },
            email: { type: 'string', format: 'email', description: 'Contact email' },
            phone: { type: 'string', description: 'Contact phone number' },
            location: { type: 'string', description: 'City/Area' },
            country: {
              type: 'string',
              enum: ['Bahrain', 'KSA', 'UAE', 'Oman', 'Qatar'],
              description: 'GCC country',
            },
            industryType: {
              type: 'string',
              enum: ['Developer', 'Port Authority', 'Marine Contractor', 'Private Owner'],
            },
            category: {
              type: 'string',
              enum: ['Private/Residential', 'Commercial Marina', 'Barge Service'],
            },
            projectScale: {
              type: 'string',
              enum: ['Small', 'Medium', 'Large'],
            },
            score: { type: 'integer', minimum: 0, maximum: 100, description: 'Lead score' },
            stage: {
              type: 'string',
              enum: ['New Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'],
            },
            estimatedValue: { type: 'number', description: 'Estimated deal value in USD' },
            winProbability: { type: 'number', minimum: 0, maximum: 1, description: 'Win probability' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['companyName', 'contactName', 'location', 'country', 'industryType'],
        },
        Message: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            leadId: { type: 'string' },
            content: { type: 'string', description: 'Generated message content' },
            messageType: {
              type: 'string',
              enum: ['Initial Outreach', 'Follow-up', 'Proposal'],
            },
            status: {
              type: 'string',
              enum: ['draft', 'sent', 'delivered', 'opened', 'replied', 'bounced'],
            },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        ScoringInput: {
          type: 'object',
          properties: {
            budget: { type: 'string', enum: ['Low', 'Medium', 'High', 'Very High'] },
            timeline: { type: 'string', enum: ['Short-term', 'Medium-term', 'Long-term'] },
            projectSize: { type: 'string', enum: ['Small', 'Medium', 'Large'] },
            painPoints: {
              type: 'array',
              items: {
                type: 'string',
                enum: [
                  'Rusting Docks',
                  'Barnacle Issues',
                  'Frequent Repairs',
                  'Corrosion Problems',
                  'High Maintenance Costs',
                  'Safety Concerns',
                  'Outdated Infrastructure',
                  'Environmental Regulations',
                ],
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', description: 'Error type' },
            message: { type: 'string', description: 'Error message' },
            code: { type: 'string', description: 'Error code' },
          },
        },
        HealthCheck: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['healthy', 'unhealthy'] },
            timestamp: { type: 'string', format: 'date-time' },
            version: { type: 'string' },
            uptime: { type: 'number' },
            checks: {
              type: 'object',
              properties: {
                database: {
                  type: 'object',
                  properties: {
                    status: { type: 'string' },
                    responseTime: { type: 'number' },
                  },
                },
              },
            },
          },
        },
      },
    },
    security: [
      { bearerAuth: [] },
    ],
    tags: [
      { name: 'Leads', description: 'Lead management operations' },
      { name: 'Discovery', description: 'Lead discovery and search' },
      { name: 'Messaging', description: 'AI-powered message generation' },
      { name: 'Analytics', description: 'Pipeline analytics and forecasting' },
      { name: 'Email', description: 'Email sending and tracking' },
      { name: 'Health', description: 'System health checks' },
    ],
  },
  apis: ['./src/app/api/**/*.ts'], // Path to API routes
}

export const swaggerSpec = swaggerJsdoc(options)

/**
 * API Documentation endpoints
 */
export const API_ENDPOINTS = {
  leads: {
    list: {
      method: 'GET',
      path: '/api/leads',
      description: 'List all leads for the authenticated user',
      query: {
        country: 'Filter by country',
        industryType: 'Filter by industry type',
        stage: 'Filter by pipeline stage',
        category: 'Filter by category',
      },
    },
    create: {
      method: 'POST',
      path: '/api/leads',
      description: 'Create a new lead',
    },
    get: {
      method: 'GET',
      path: '/api/leads/{id}',
      description: 'Get a specific lead by ID',
    },
    update: {
      method: 'PUT',
      path: '/api/leads/{id}',
      description: 'Update a lead',
    },
    delete: {
      method: 'DELETE',
      path: '/api/leads/{id}',
      description: 'Delete a lead',
    },
    score: {
      method: 'POST',
      path: '/api/leads/{id}/score',
      description: 'Calculate lead score',
    },
  },
  discovery: {
    search: {
      method: 'POST',
      path: '/api/discover',
      description: 'Search for potential leads across GCC',
    },
  },
  messaging: {
    generate: {
      method: 'POST',
      path: '/api/generate-message',
      description: 'Generate AI-powered outreach message',
    },
  },
  email: {
    send: {
      method: 'POST',
      path: '/api/email/send',
      description: 'Send email to lead',
    },
  },
  health: {
    check: {
      method: 'GET',
      path: '/api/health',
      description: 'System health check',
    },
  },
}

export default swaggerSpec
