import { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../types';

export function createOpenAPIApp() {
  return new OpenAPIHono<AppEnv>({
    defaultHook: (result, c) => {
      if (!result.success) {
        const details: Record<string, string[]> = {};
        for (const issue of result.error.issues) {
          const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
          const list = details[key] ?? [];
          list.push(issue.message);
          details[key] = list;
        }
        return c.json(
          {
            error: 'Validation failed',
            details,
          },
          400
        );
      }
    },
  });
}
