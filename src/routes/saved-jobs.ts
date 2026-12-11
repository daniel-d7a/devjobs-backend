import { createRoute, z } from '@hono/zod-openapi';
import { and, desc, eq } from 'drizzle-orm';
import { createDb } from '../db';
import { jobs, savedJobs } from '../db/schema';
import { mapJobRowToJob } from '../lib/mapper';
import { createOpenAPIApp } from '../lib/openapi';
import { requireAuth } from '../middleware/auth';
import { ApiErrorSchema, JobSchema } from '../validators/common';
import { SavedJobIdParamSchema } from '../validators/jobs';

const savedJobRoutes = createOpenAPIApp();

// 1. GET /api/saved-jobs (Required Auth)
const listSavedJobsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Saved Jobs'],
  summary: 'List saved jobs for the authenticated user',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  responses: {
    200: {
      description: 'Saved jobs list and IDs',
      content: {
        'application/json': {
          schema: z.object({
            jobs: z.array(JobSchema),
            savedIds: z.array(z.string()),
          }),
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

savedJobRoutes.openapi(listSavedJobsRoute, async (c) => {
  const authUser = c.get('user');
  const db = createDb(c.env.DB);

  const rows = await db
    .select({ job: jobs })
    .from(savedJobs)
    .innerJoin(jobs, eq(savedJobs.jobId, jobs.id))
    .where(eq(savedJobs.userId, authUser.sub))
    .orderBy(desc(savedJobs.savedAt));

  const mappedJobs = rows.map((r) => mapJobRowToJob(r.job));
  const savedIds = mappedJobs.map((j) => j.id);

  return c.json({ jobs: mappedJobs, savedIds }, 200);
});

// 2. POST /api/saved-jobs/:jobId (Required Auth)
const saveJobRoute = createRoute({
  method: 'post',
  path: '/{jobId}',
  tags: ['Saved Jobs'],
  summary: 'Save a job for the authenticated user',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  request: {
    params: SavedJobIdParamSchema,
  },
  responses: {
    201: {
      description: 'Job saved',
      content: {
        'application/json': {
          schema: z.object({ saved: z.literal(true), jobId: z.string() }),
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
    404: {
      description: 'Job not found',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

savedJobRoutes.openapi(saveJobRoute, async (c) => {
  const authUser = c.get('user');
  const { jobId } = c.req.valid('param');
  const db = createDb(c.env.DB);

  const job = await db.select({ id: jobs.id }).from(jobs).where(eq(jobs.id, jobId)).get();
  if (!job) {
    return c.json({ error: 'Job not found' }, 404);
  }

  await db
    .insert(savedJobs)
    .values({
      userId: authUser.sub,
      jobId,
      savedAt: new Date().toISOString(),
    })
    .onConflictDoNothing();

  return c.json({ saved: true as const, jobId }, 201);
});

// 3. DELETE /api/saved-jobs/:jobId (Required Auth)
const unsaveJobRoute = createRoute({
  method: 'delete',
  path: '/{jobId}',
  tags: ['Saved Jobs'],
  summary: 'Remove a saved job for the authenticated user',
  security: [{ bearerAuth: [] }],
  middleware: [requireAuth] as const,
  request: {
    params: SavedJobIdParamSchema,
  },
  responses: {
    200: {
      description: 'Job unsaved',
      content: {
        'application/json': {
          schema: z.object({ saved: z.literal(false), jobId: z.string() }),
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: { 'application/json': { schema: ApiErrorSchema } },
    },
  },
});

savedJobRoutes.openapi(unsaveJobRoute, async (c) => {
  const authUser = c.get('user');
  const { jobId } = c.req.valid('param');
  const db = createDb(c.env.DB);

  await db
    .delete(savedJobs)
    .where(and(eq(savedJobs.userId, authUser.sub), eq(savedJobs.jobId, jobId)));

  return c.json({ saved: false as const, jobId }, 200);
});

export default savedJobRoutes;
