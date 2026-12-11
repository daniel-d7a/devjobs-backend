import type { JobRow, UserRow } from '../db/schema';
import type { AuthUser, ExperienceLevel, Job, JobCategory, JobType } from '../types';

function safeParseStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

export function mapUserRowToAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.createdAt,
  };
}

export function mapJobRowToJob(row: JobRow): Job {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    company: {
      name: row.companyName,
      logo: row.companyLogo ?? null,
      website: row.companyWebsite ?? null,
    },
    location: row.location,
    isRemote: row.isRemote,
    jobType: row.jobType as JobType,
    category: row.category as JobCategory,
    experienceLevel: row.experienceLevel as ExperienceLevel,
    salaryMin: row.salaryMin ?? null,
    salaryMax: row.salaryMax ?? null,
    currency: row.currency,
    description: row.description,
    requirements: safeParseStringArray(row.requirements),
    tags: safeParseStringArray(row.tags),
    applyUrl: row.applyUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
