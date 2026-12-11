import { createRoute, z } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';
import { createOpenAPIApp } from './lib/openapi';
import authRoutes from './routes/auth';
import jobRoutes from './routes/jobs';
import savedJobRoutes from './routes/saved-jobs';

const app = createOpenAPIApp();

// CORS (explicit allowlist for browser calls from frontend)
app.use('/api/*', async (c, next) => {
  const origin = c.env.FRONTEND_URL || 'http://localhost:3000';
  const corsMiddleware = cors({
    origin,
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  });
  return corsMiddleware(c, next);
});

// Register bearerAuth security scheme for OpenAPI / Scalar docs
app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'JWT Bearer token returned by /api/auth/login or /api/auth/register',
});

// Health check
const healthRoute = createRoute({
  method: 'get',
  path: '/api/health',
  tags: ['System'],
  summary: 'API health check',
  responses: {
    200: {
      description: 'Service is healthy',
      content: {
        'application/json': {
          schema: z.object({
            status: z.literal('ok'),
            timestamp: z.string(),
          }),
        },
      },
    },
  },
});

app.openapi(healthRoute, (c) => {
  return c.json({ status: 'ok' as const, timestamp: new Date().toISOString() }, 200);
});

// Mount API routes
app.route('/api/auth', authRoutes);
app.route('/api/jobs', jobRoutes);
app.route('/api/saved-jobs', savedJobRoutes);

// Public OpenAPI 3.1 JSON spec
app.doc31('/openapi.json', {
  openapi: '3.1.0',
  info: {
    title: 'DevJobs API',
    version: '1.0.0',
    description: [
      'REST API for the **DevJobs** developer job board, built with Hono, Cloudflare D1, Drizzle ORM, and Zod OpenAPI.',
      '',
      '### Getting Started',
      '1. **Authenticate** via `POST /api/auth/login` or `POST /api/auth/register` to receive a JWT `token`.',
      '2. Click **Authorize** (Bearer Auth) and paste your token to test protected endpoints.',
      '',
      '### Demo Accounts',
      '- `alice@devjobs.dev` / `Password123!`',
      '- `bob@devjobs.dev` / `Password123!`',
    ].join('\n'),
  },
  tags: [
    { name: 'System', description: 'Health and metadata' },
    { name: 'Auth', description: 'JWT Bearer token authentication' },
    { name: 'Jobs', description: 'Public job catalog and owner CRUD' },
    { name: 'Saved Jobs', description: 'Authenticated user bookmarks' },
  ],
});

// Public Scalar interactive API reference
app.get(
  '/docs',
  Scalar({
    url: '/openapi.json',
    pageTitle: 'DevJobs API Reference',
    theme: 'default',
    defaultHttpClient: {
      targetKey: 'js',
      clientKey: 'fetch',
    },
    defaultOpenAllTags: false,
  })
);

// Redirect root to Scalar docs for convenience
app.get('/', (c) => c.redirect('/docs'));

// 404 handler
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// Global error handler
app.onError((err, c) => {
  console.error('Unhandled API error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;
