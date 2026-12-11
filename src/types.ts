import type { D1Database } from '@cloudflare/workers-types';

export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type JobCategory = 'frontend' | 'backend' | 'fullstack' | 'mobile' | 'devops' | 'ai-ml';
export type ExperienceLevel = 'junior' | 'mid' | 'senior' | 'lead';

export interface Company {
  name: string;
  logo?: string | null;
  website?: string | null;
}

export interface Job {
  id: string;
  userId: string;
  title: string;
  company: Company;
  location: string;
  isRemote: boolean;
  jobType: JobType;
  category: JobCategory;
  experienceLevel: ExperienceLevel;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency: string;
  description: string;
  requirements: string[];
  tags: string[];
  applyUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  exp: number;
  iat: number;
}

export interface Bindings {
  DB: D1Database;
  JWT_SECRET: string;
  FRONTEND_URL: string;
  ENVIRONMENT: 'development' | 'production';
}

export interface Variables {
  user: JwtPayload;
}

export type AppEnv = {
  Bindings: Bindings;
  Variables: Variables;
};
