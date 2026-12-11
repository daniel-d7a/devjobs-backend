import type { D1Database } from '@cloudflare/workers-types';
import { getPlatformProxy } from 'wrangler';
import { createDb } from './index';
import { jobs, users } from './schema';
import { hashPassword } from '../lib/password';

const ALICE_ID = '11111111-1111-4111-8111-111111111111';
const BOB_ID = '22222222-2222-4222-8222-222222222222';
const DEMO_PASSWORD = 'Password123!';

function daysAgoIso(days: number): string {
  const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return date.toISOString();
}

async function seed() {
  const proxy = await getPlatformProxy<{ DB: D1Database }>({
    configPath: './wrangler.toml',
    persist: true,
  });

  try {
    const db = createDb(proxy.env.DB);
    const passwordHash = await hashPassword(DEMO_PASSWORD);
    const now = new Date().toISOString();

    const seedUsers = [
      {
        id: ALICE_ID,
        name: 'Alice Johnson',
        email: 'alice@devjobs.dev',
        passwordHash,
        createdAt: daysAgoIso(30),
      },
      {
        id: BOB_ID,
        name: 'Bob Hassan',
        email: 'bob@devjobs.dev',
        passwordHash,
        createdAt: daysAgoIso(28),
      },
    ];

    for (const user of seedUsers) {
      await db.insert(users).values(user).onConflictDoNothing();
    }

    const seedJobs = [
      {
        id: 'job-0001-frontend-senior',
        userId: ALICE_ID,
        title: 'Senior Frontend Engineer (Next.js)',
        companyName: 'NileCloud',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=NC',
        companyWebsite: 'https://nilecloud.dev',
        location: 'Cairo, Egypt',
        isRemote: true,
        jobType: 'full-time',
        category: 'frontend',
        experienceLevel: 'senior',
        salaryMin: 75000,
        salaryMax: 105000,
        currency: 'USD',
        description:
          'Lead the frontend architecture of our cloud developer dashboard built with Next.js App Router, React Server Components, and Tailwind CSS. Collaborate closely with design and platform teams to deliver fast, accessible user experiences.',
        requirements: JSON.stringify([
          '5+ years production React and TypeScript experience',
          'Deep understanding of Next.js App Router and SSR/RSC patterns',
          'Strong eye for UI polish, accessibility, and web performance',
        ]),
        tags: JSON.stringify(['Next.js', 'React', 'TypeScript', 'Tailwind']),
        applyUrl: 'https://nilecloud.dev/careers/senior-frontend',
        createdAt: daysAgoIso(1),
        updatedAt: now,
      },
      {
        id: 'job-0002-backend-hono',
        userId: BOB_ID,
        title: 'Edge Backend Engineer (Cloudflare Workers)',
        companyName: 'EdgeForge',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=EF',
        companyWebsite: 'https://edgeforge.io',
        location: 'Remote',
        isRemote: true,
        jobType: 'full-time',
        category: 'backend',
        experienceLevel: 'mid',
        salaryMin: 85000,
        salaryMax: 115000,
        currency: 'USD',
        description:
          'Design and operate globally distributed APIs running on Cloudflare Workers, D1, and Durable Objects. You will build resilient REST and WebSocket services with sub-50ms p95 latency.',
        requirements: JSON.stringify([
          '3+ years building TypeScript or Node.js backend services',
          'Experience with SQL databases and schema migrations',
          'Familiarity with serverless/edge runtimes (Cloudflare Workers, Hono)',
        ]),
        tags: JSON.stringify(['Hono', 'Cloudflare', 'TypeScript', 'D1', 'Drizzle']),
        applyUrl: 'https://edgeforge.io/jobs/edge-backend',
        createdAt: daysAgoIso(2),
        updatedAt: now,
      },
      {
        id: 'job-0003-fullstack-lead',
        userId: ALICE_ID,
        title: 'Lead Fullstack TypeScript Engineer',
        companyName: 'Oasis Pay',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=OP',
        companyWebsite: 'https://oasispay.example.com',
        location: 'Dubai, UAE',
        isRemote: false,
        jobType: 'full-time',
        category: 'fullstack',
        experienceLevel: 'lead',
        salaryMin: 120000,
        salaryMax: 155000,
        currency: 'USD',
        description:
          'Own end-to-end delivery of merchant payment tooling across our Next.js web app and PostgreSQL/Node APIs. Mentor a team of 5 engineers and shape technical roadmaps.',
        requirements: JSON.stringify([
          '7+ years fullstack engineering experience',
          'Proven track record leading fintech or high-reliability web systems',
          'Strong system design and mentoring skills',
        ]),
        tags: JSON.stringify(['TypeScript', 'Next.js', 'PostgreSQL', 'Node.js']),
        applyUrl: 'https://oasispay.example.com/careers/lead-fullstack',
        createdAt: daysAgoIso(3),
        updatedAt: now,
      },
      {
        id: 'job-0004-mobile-react-native',
        userId: BOB_ID,
        title: 'Mobile Engineer (React Native / Expo)',
        companyName: 'PulseFit',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=PF',
        companyWebsite: 'https://pulsefit.app',
        location: 'London, UK',
        isRemote: true,
        jobType: 'full-time',
        category: 'mobile',
        experienceLevel: 'mid',
        salaryMin: 70000,
        salaryMax: 95000,
        currency: 'GBP',
        description:
          'Build smooth 60fps iOS and Android workout tracking experiences using React Native and Expo. Work directly with product designers on offline-first sync and wearable integrations.',
        requirements: JSON.stringify([
          '3+ years React Native experience shipping to App Store and Google Play',
          'Experience with Reanimated, Gesture Handler, and offline storage',
          'Comfortable debugging native iOS/Android build pipelines',
        ]),
        tags: JSON.stringify(['React Native', 'Expo', 'TypeScript', 'Mobile']),
        applyUrl: 'https://pulsefit.app/jobs/mobile-engineer',
        createdAt: daysAgoIso(4),
        updatedAt: now,
      },
      {
        id: 'job-0005-devops-sre',
        userId: ALICE_ID,
        title: 'DevOps & Platform Engineer',
        companyName: 'KubeScale',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=KS',
        companyWebsite: 'https://kubescale.io',
        location: 'Berlin, Germany',
        isRemote: true,
        jobType: 'contract',
        category: 'devops',
        experienceLevel: 'senior',
        salaryMin: 95000,
        salaryMax: 130000,
        currency: 'EUR',
        description:
          'Automate multi-region Kubernetes clusters, Terraform infrastructure modules, and GitHub Actions CI/CD workflows for high-traffic SaaS customers.',
        requirements: JSON.stringify([
          '4+ years managing Kubernetes and Terraform in production',
          'Strong observability experience (OpenTelemetry, Prometheus, Grafana)',
          'Solid Linux networking and security fundamentals',
        ]),
        tags: JSON.stringify(['Kubernetes', 'Terraform', 'AWS', 'CI/CD']),
        applyUrl: 'https://kubescale.io/careers/devops-contract',
        createdAt: daysAgoIso(5),
        updatedAt: now,
      },
      {
        id: 'job-0006-aiml-engineer',
        userId: BOB_ID,
        title: 'Applied AI / LLM Engineer',
        companyName: 'VectorMind',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=VM',
        companyWebsite: 'https://vectormind.ai',
        location: 'Remote',
        isRemote: true,
        jobType: 'full-time',
        category: 'ai-ml',
        experienceLevel: 'senior',
        salaryMin: 130000,
        salaryMax: 175000,
        currency: 'USD',
        description:
          'Build retrieval-augmented generation pipelines, evaluation harnesses, and low-latency agent workflows in Python and TypeScript for enterprise knowledge bases.',
        requirements: JSON.stringify([
          'Experience building production LLM applications and eval suites',
          'Strong Python and TypeScript engineering fundamentals',
          'Familiarity with vector databases, embeddings, and prompt optimization',
        ]),
        tags: JSON.stringify(['Python', 'LLMs', 'RAG', 'TypeScript']),
        applyUrl: 'https://vectormind.ai/jobs/applied-ai',
        createdAt: daysAgoIso(6),
        updatedAt: now,
      },
      {
        id: 'job-0007-frontend-intern',
        userId: ALICE_ID,
        title: 'Frontend Engineering Intern',
        companyName: 'PixelCraft Studio',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=PC',
        companyWebsite: 'https://pixelcraft.studio',
        location: 'Cairo, Egypt',
        isRemote: false,
        jobType: 'internship',
        category: 'frontend',
        experienceLevel: 'junior',
        salaryMin: 12000,
        salaryMax: 18000,
        currency: 'USD',
        description:
          'Join our engineering team for a 6-month paid internship building interactive UI components with React, TypeScript, and Tailwind CSS alongside senior mentors.',
        requirements: JSON.stringify([
          'Solid fundamentals in HTML, CSS, JavaScript, and React',
          'Portfolio or GitHub projects demonstrating clean UI work',
          'Eagerness to learn testing, Git workflows, and code reviews',
        ]),
        tags: JSON.stringify(['React', 'Tailwind', 'JavaScript', 'CSS']),
        applyUrl: 'https://pixelcraft.studio/internships/frontend',
        createdAt: daysAgoIso(7),
        updatedAt: now,
      },
      {
        id: 'job-0008-backend-go',
        userId: BOB_ID,
        title: 'Backend Engineer (Go & Distributed Systems)',
        companyName: 'StreamLine Data',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=SL',
        companyWebsite: 'https://streamlinedata.io',
        location: 'Amsterdam, Netherlands',
        isRemote: true,
        jobType: 'full-time',
        category: 'backend',
        experienceLevel: 'senior',
        salaryMin: 90000,
        salaryMax: 120000,
        currency: 'EUR',
        description:
          'Architect high-throughput event ingestion pipelines in Go processing millions of analytics events per minute with Kafka and ClickHouse.',
        requirements: JSON.stringify([
          '4+ years Go backend development',
          'Experience with Kafka, Redis, or ClickHouse',
          'Strong debugging and profiling skills',
        ]),
        tags: JSON.stringify(['Go', 'Kafka', 'ClickHouse', 'Microservices']),
        applyUrl: 'https://streamlinedata.io/careers/go-backend',
        createdAt: daysAgoIso(8),
        updatedAt: now,
      },
      {
        id: 'job-0009-fullstack-parttime',
        userId: ALICE_ID,
        title: 'Part-Time Fullstack Developer (Next.js + Prisma)',
        companyName: 'EduSpark',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=ES',
        companyWebsite: 'https://eduspark.org',
        location: 'Remote',
        isRemote: true,
        jobType: 'part-time',
        category: 'fullstack',
        experienceLevel: 'mid',
        salaryMin: 35000,
        salaryMax: 50000,
        currency: 'USD',
        description:
          'Work 20 hours/week expanding our interactive coding bootcamp platform, adding student progress dashboards, assignment graders, and real-time notifications.',
        requirements: JSON.stringify([
          '2+ years with Next.js, TypeScript, and relational databases',
          'Self-directed communication in an async remote team',
          'Passion for developer education',
        ]),
        tags: JSON.stringify(['Next.js', 'Prisma', 'TypeScript', 'PostgreSQL']),
        applyUrl: 'https://eduspark.org/jobs/part-time-fullstack',
        createdAt: daysAgoIso(9),
        updatedAt: now,
      },
      {
        id: 'job-0010-mobile-flutter',
        userId: BOB_ID,
        title: 'Junior Flutter Developer',
        companyName: 'BazaarGo',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=BG',
        companyWebsite: 'https://bazaargo.example.com',
        location: 'Alexandria, Egypt',
        isRemote: false,
        jobType: 'full-time',
        category: 'mobile',
        experienceLevel: 'junior',
        salaryMin: 24000,
        salaryMax: 36000,
        currency: 'USD',
        description:
          'Help build and maintain our consumer e-commerce mobile app in Flutter. You will implement checkout flows, push notifications, and state management improvements.',
        requirements: JSON.stringify([
          '1+ year Flutter and Dart development experience',
          'Understanding of REST APIs and state management (Bloc or Riverpod)',
          'Clean Git habits and attention to detail',
        ]),
        tags: JSON.stringify(['Flutter', 'Dart', 'REST', 'Mobile']),
        applyUrl: 'https://bazaargo.example.com/careers/flutter',
        createdAt: daysAgoIso(10),
        updatedAt: now,
      },
      {
        id: 'job-0011-devops-junior',
        userId: ALICE_ID,
        title: 'Cloud Infrastructure Engineer (CI/CD)',
        companyName: 'DeployFast',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=DF',
        companyWebsite: 'https://deployfast.dev',
        location: 'London, UK',
        isRemote: true,
        jobType: 'part-time',
        category: 'devops',
        experienceLevel: 'mid',
        salaryMin: 45000,
        salaryMax: 60000,
        currency: 'GBP',
        description:
          'Maintain container build pipelines, Docker images, and Cloudflare edge routing rules for developer preview environments.',
        requirements: JSON.stringify([
          '2+ years with Docker, GitHub Actions, and cloud providers',
          'Experience scripting with Bash or TypeScript',
          'Understanding of DNS, TLS, and reverse proxies',
        ]),
        tags: JSON.stringify(['Docker', 'GitHub Actions', 'Cloudflare', 'Linux']),
        applyUrl: 'https://deployfast.dev/jobs/cloud-infra',
        createdAt: daysAgoIso(11),
        updatedAt: now,
      },
      {
        id: 'job-0012-aiml-contract',
        userId: BOB_ID,
        title: 'Machine Learning Engineer (Computer Vision)',
        companyName: 'Visionary Labs',
        companyLogo: 'https://api.dicebear.com/9.x/initials/svg?seed=VL',
        companyWebsite: 'https://visionarylabs.ai',
        location: 'Berlin, Germany',
        isRemote: true,
        jobType: 'contract',
        category: 'ai-ml',
        experienceLevel: 'lead',
        salaryMin: 110000,
        salaryMax: 145000,
        currency: 'EUR',
        description:
          'Optimize PyTorch object detection models for edge inference using ONNX and TensorRT on a 6-month contract with extension option.',
        requirements: JSON.stringify([
          '5+ years ML/Computer Vision engineering with PyTorch',
          'Hands-on model quantization and ONNX/TensorRT optimization',
          'Experience deploying ML services in Dockerized GPU environments',
        ]),
        tags: JSON.stringify(['PyTorch', 'ONNX', 'Python', 'Computer Vision']),
        applyUrl: 'https://visionarylabs.ai/careers/cv-lead',
        createdAt: daysAgoIso(12),
        updatedAt: now,
      },
    ];

    for (const job of seedJobs) {
      await db.insert(jobs).values(job).onConflictDoNothing();
    }

    console.log(`Seed complete: ${seedUsers.length} users, ${seedJobs.length} jobs.`);
    console.log('Demo accounts (password: Password123!): alice@devjobs.dev, bob@devjobs.dev');
  } finally {
    await proxy.dispose();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
