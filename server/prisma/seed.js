import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Database Seeding ---');

  const isProduction = process.env.NODE_ENV === 'production';
  const seedSamples = !isProduction || process.env.SEED_SAMPLE_DATA === 'true';

  // 1. Seed Admin User
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@jahzbuilds.com').toLowerCase().trim();
  const envSeedPassword = process.env.ADMIN_SEED_PASSWORD;
  const allowDefaultPw = process.env.ALLOW_DEFAULT_ADMIN_PASSWORD === 'true';

  if (isProduction && !allowDefaultPw) {
    if (!envSeedPassword || envSeedPassword.length < 12 || envSeedPassword === 'AdminPass123!') {
      throw new Error(
        'Production seed requires ADMIN_SEED_PASSWORD (>= 12 chars and not the default dev password). ' +
        'Set it via `dokku config:set --no-restart jahzbuilds ADMIN_SEED_PASSWORD="..."` or pass ALLOW_DEFAULT_ADMIN_PASSWORD=true intentionally.'
      );
    }
  }

  const rawPassword = envSeedPassword || 'AdminPass123!';
  const passwordHash = await bcrypt.hash(rawPassword, 12);
  const resetPassword = process.env.ADMIN_RESET_PASSWORD === 'true';

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: resetPassword ? { passwordHash } : {},
    create: {
      email: adminEmail,
      name: 'Jahsmine Aninta',
      passwordHash,
      role: 'ADMIN'
    }
  });
  console.log(`✓ Admin user ready: ${admin.email}${resetPassword ? ' (password updated)' : ''}`);

  // 2. Seed Default Site Settings (never overwrite existing admin edits)
  const defaultSettings = [
    { key: 'site_title', value: 'JahzBuilds — Building your digital presence' },
    { key: 'hero_headline', value: 'Modern websites for growing businesses.' },
    { key: 'hero_subheadline', value: 'Bespoke web applications, high-conversion marketing platforms, and scalable backends crafted with precision engineering.' },
    { key: 'contact_email', value: 'hello@jahzbuilds.com' },
    { key: 'whatsapp', value: '+2348000000000' },
    { key: 'linkedin_url', value: 'https://linkedin.com/in/jahsmine-aninta' },
    { key: 'github_url', value: 'https://github.com/jahzbuilds' },
    { key: 'twitter_url', value: 'https://x.com/jahzbuilds' },
    { key: 'availability_status', value: 'Available for Q2/Q3 Projects' }
  ];

  for (const s of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s
    });
  }
  console.log(`✓ Verified ${defaultSettings.length} default site settings`);

  // 3. Seed Core Services
  const services = [
    {
      title: 'Full-Stack Web Applications',
      slug: 'full-stack-web-applications',
      shortDescription: 'Custom, high-performance web applications built with modern React, Node.js, and rock-solid relational databases.',
      description: 'End-to-end web application development tailored to your exact business workflow. From interactive user interfaces to robust cloud architectures, each build is optimized for speed, reliability, and maintainability.',
      deliverables: [
        'Responsive React single-page or hybrid applications',
        'Secure authentication, session management, and RBAC',
        'Clean PostgreSQL schemas and Prisma ORM layer',
        'Automated CI/CD pipelines and production hosting'
      ],
      icon: 'Layers',
      order: 1,
      published: true
    },
    {
      title: 'Modern Business Websites & CMS',
      slug: 'modern-business-websites',
      shortDescription: 'High-conversion marketing websites with custom content management, blazing speed, and SEO best practices.',
      description: 'Transform your brand presence with a bespoke website that positions your business ahead of the competition. Built without bloated page builders, ensuring lightning-fast load times and seamless lead capture.',
      deliverables: [
        'Tailored design system aligned with your brand identity',
        'Lightweight, intuitive content editing dashboard',
        'Technical SEO, Open Graph tags, and structured data',
        'Integrated lead capture forms with instant notifications'
      ],
      icon: 'Monitor',
      order: 2,
      published: true
    },
    {
      title: 'API Engineering & Cloud Architecture',
      slug: 'api-engineering-cloud-architecture',
      shortDescription: 'Resilient REST APIs, asynchronous background queue processing, and third-party integrations.',
      description: 'Architecting scalable server-side systems that handle spikes effortlessly. Whether integrating payment gateways, orchestrating asynchronous email workflows, or designing RESTful microservices.',
      deliverables: [
        'RESTful API design with strict Zod payload validation',
        'Redis-backed asynchronous job queues (BullMQ)',
        'Third-party payment and CRM integrations',
        'Security hardening with rate limiting, Helmet, and CORS'
      ],
      icon: 'Server',
      order: 3,
      published: true
    }
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service
    });
  }
  console.log(`✓ Verified ${services.length} services`);

  // 4. Seed Projects & Case Studies (core projects always ensured; sample placeholders skipped in production unless SEED_SAMPLE_DATA=true)
  const coreProjects = [
    {
      title: 'JahzJournals Publishing Platform',
      slug: 'jahzjournals',
      shortDescription: 'A high-performance digital publishing platform and technical journaling engine with sub-50ms cache hits and markdown rendering.',
      overview: 'JahzJournals is a bespoke personal publication and knowledge-sharing engine built to eliminate the bloat and sluggish load times of traditional CMS platforms like WordPress or Ghost. It serves engineering deep dives, architectural breakdowns, and product essays with zero layout shift, instant search, and automated newsletter dispatching.',
      challenge: 'Most publishing platforms suffer from heavy client bundles, database query thrashing on viral spikes, unoptimized media delivery, and brittle third-party plugin ecosystems that slow page loads past 3 seconds on mobile networks.',
      solution: 'Engineered a modern, cache-first full-stack architecture using Node.js, Express, and React. Articles are authored in Markdown, parsed and indexed ahead of time, with high-frequency reads cached in Redis. Integrated Cloudinary for responsive WebP/AVIF transformations, and implemented an asynchronous BullMQ queue to distribute email digest notifications to subscribers without blocking HTTP request threads.',
      outcome: 'Achieved a 99+ Lighthouse performance score on mobile, cut first contentful paint (FCP) to under 400ms, and successfully maintained zero downtime during traffic surges from social media shares.',
      technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'Tailwind CSS'],
      coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
      coverImageId: 'jahzjournals_cover',
      liveUrl: 'https://jahzbuilds.com/work/jahzjournals',
      repositoryUrl: 'https://github.com/jahzbuilds/jahzjournals',
      featured: true,
      published: true,
      order: 1,
      publishedAt: new Date()
    },
    {
      title: 'EduMan School & Learning Management System',
      slug: 'eduman',
      shortDescription: 'An all-in-one school administration and student information portal featuring role-based access control, grade tracking, automated fee invoicing, and attendance management.',
      overview: 'EduMan is an enterprise-grade education management portal designed to streamline operational workflows for primary and secondary institutions. The platform consolidates student enrollment, academic reporting, teacher grading books, parent communication, and fee reconciliation into an intuitive unified dashboard.',
      challenge: 'The institution was burdened by fragmented paper logs and disjointed spreadsheets. Report card generation required weeks of manual data entry, attendance tracking suffered from frequent record mismatches, and parents lacked real-time visibility into student performance and invoice statuses.',
      solution: 'Architected a robust multi-role relational application with PostgreSQL and Express, enforcing strict role-based access control (Admins, Teachers, Students, Parents) via JWT and granular permission middleware. Built dynamic React dashboards with accessible data tables, automated term report compilation with printable PDF generation, and automated reminder queues for outstanding tuition payments.',
      outcome: 'Reduced administrative report processing time by 85%, eliminated duplicate student identity records across academic sessions, and enabled parents to securely track grades and download receipts in real time.',
      technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'Recharts'],
      coverImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
      coverImageId: 'eduman_cover',
      liveUrl: 'https://jahzbuilds.com/work/eduman',
      repositoryUrl: 'https://github.com/jahzbuilds/eduman',
      featured: true,
      published: true,
      order: 2,
      publishedAt: new Date()
    }
  ];

  const sampleProjects = [
    {
      title: 'NexusCommerce Platform',
      slug: 'nexuscommerce-platform',
      shortDescription: '[Sample Case Study] High-performance headless e-commerce store with real-time stock sync and instant checkout.',
      overview: 'NexusCommerce is a modern e-commerce platform built to solve latency bottlenecks in legacy stores. It combines a snappy client-side catalog with an asynchronous order-processing backend.',
      challenge: 'High customer abandonment rates caused by sluggish checkout pages and race conditions in concurrent inventory reservation.',
      solution: 'Engineered an event-driven architecture using Node.js, Redis locks for inventory safety, and a modular React frontend optimized for mobile-first checkout flows.',
      outcome: 'Sub-100ms API response times across catalog browsing, eliminated double-booking bugs during flash sales, and reduced page load times by over 60%.',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'Redis', 'Tailwind CSS', 'Docker'],
      coverImage: 'https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&w=1200&q=80',
      coverImageId: 'sample_nexus_cover',
      liveUrl: 'https://example.com/demo/nexus',
      repositoryUrl: 'https://github.com/jahzbuilds/sample-nexuscommerce',
      featured: true,
      published: true,
      order: 3,
      publishedAt: new Date()
    },
    {
      title: 'PulseFlow Workflow Automation',
      slug: 'pulseflow-workflow-automation',
      shortDescription: '[Sample Case Study] Asynchronous job pipeline and webhook orchestration dashboard for SaaS integrations.',
      overview: 'PulseFlow is an internal operations hub designed to aggregate inbound webhook events from multiple SaaS tools, validate payloads, and distribute tasks reliably to worker pools.',
      challenge: 'Unreliable third-party webhooks were causing silent drops, data desynchronization, and manual intervention headaches for operations staff.',
      solution: 'Constructed an idempotent Express ingestion engine with BullMQ queues, automatic exponential retry strategies, and an administrative audit dashboard.',
      outcome: 'Achieved 99.99% successful event delivery with zero manual data reconciliations required over high-volume testing.',
      technologies: ['Express.js', 'BullMQ', 'Redis', 'PostgreSQL', 'Prisma', 'Recharts'],
      coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      coverImageId: 'sample_pulse_cover',
      liveUrl: 'https://example.com/demo/pulseflow',
      repositoryUrl: 'https://github.com/jahzbuilds/sample-pulseflow',
      featured: true,
      published: true,
      order: 4,
      publishedAt: new Date()
    },
    {
      title: 'Apex Talent Directory',
      slug: 'apex-talent-directory',
      shortDescription: '[Sample Case Study] Specialized talent discovery portal with instant search, resume parsing, and interview scheduling.',
      overview: 'Apex Talent Directory is a boutique marketplace connecting specialized technical contractors with verified enterprise hiring teams.',
      challenge: 'Clunky search filters and unoptimized database queries resulted in 3-5 second delays when filtering candidates across multiple skills and locations.',
      solution: 'Implemented compound PostgreSQL indices, a dedicated search cache layer in Redis, and an accessible React UI featuring debounced queries.',
      outcome: 'Instant search filtering with sub-50ms query latency and a modern, high-converting candidate profile showcase.',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'Prisma', 'Tailwind CSS'],
      coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      coverImageId: 'sample_apex_cover',
      liveUrl: 'https://example.com/demo/apex',
      repositoryUrl: null,
      featured: true,
      published: true,
      order: 5,
      publishedAt: new Date()
    }
  ];

  const projectsToSeed = seedSamples ? [...coreProjects, ...sampleProjects] : coreProjects;

  for (const project of projectsToSeed) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: project
    });
  }
  console.log(`✓ Verified ${projectsToSeed.length} projects${seedSamples ? ' (including samples)' : ' (production mode: samples skipped)'}`);

  // 5. Seed Sample Testimonial (dev/staging only unless SEED_SAMPLE_DATA=true)
  if (seedSamples) {
    const sampleTestimonials = [
      {
        clientName: 'Alex Vance',
        clientRole: 'Head of Engineering',
        company: 'Veloce Labs [Sample]',
        content: 'Jahz is a true craftsman. He brought senior-level architectural thinking to our web application rebuild, delivered ahead of schedule, and communicated proactively at every step.',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        avatarId: 'sample_avatar_1',
        rating: 5,
        featured: true,
        order: 1
      }
    ];

    for (const t of sampleTestimonials) {
      const existing = await prisma.testimonial.findFirst({
        where: { clientName: t.clientName, company: t.company }
      });
      if (!existing) {
        await prisma.testimonial.create({ data: t });
      }
    }
    console.log(`✓ Verified ${sampleTestimonials.length} sample testimonials`);
  } else {
    console.log('✓ Skipped sample testimonial seeding in production');
  }

  console.log('--- Database Seeding Complete ---');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
