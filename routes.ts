import { z } from 'zod';
import { insertIncidentSchema, insertResourceSchema, incidents, resources, satelliteEvents, systemConfigs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  incidents: {
    list: {
      method: 'GET' as const,
      path: '/api/incidents' as const,
      responses: {
        200: z.array(z.custom<typeof incidents.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/incidents/:id' as const,
      responses: {
        200: z.custom<typeof incidents.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/incidents' as const,
      input: insertIncidentSchema,
      responses: {
        201: z.custom<typeof incidents.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/incidents/:id' as const,
      input: insertIncidentSchema.partial(),
      responses: {
        200: z.custom<typeof incidents.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  resources: {
    list: {
      method: 'GET' as const,
      path: '/api/resources' as const,
      responses: {
        200: z.array(z.custom<typeof resources.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/resources' as const,
      input: insertResourceSchema,
      responses: {
        201: z.custom<typeof resources.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/resources/:id' as const,
      input: insertResourceSchema.partial(),
      responses: {
        200: z.custom<typeof resources.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  satelliteEvents: {
    list: {
      method: 'GET' as const,
      path: '/api/satellite-events' as const,
      responses: {
        200: z.array(z.custom<typeof satelliteEvents.$inferSelect>()),
      },
    },
    sync: {
      method: 'POST' as const,
      path: '/api/satellite-events/sync' as const,
      responses: {
        200: z.object({ message: z.string(), count: z.number() }),
      },
    },
  },
  configs: {
    list: {
      method: 'GET' as const,
      path: '/api/configs' as const,
      responses: {
        200: z.array(z.custom<typeof systemConfigs.$inferSelect>()),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/configs/:key' as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.custom<typeof systemConfigs.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};
