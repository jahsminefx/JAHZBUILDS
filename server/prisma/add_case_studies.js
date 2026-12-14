import { prisma } from '../src/config/prisma.js';

async function addCaseStudies() {
  console.log('--- Adding JahzJournals and EduMan Case Studies ---');

  const newProjects = [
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

  for (const project of newProjects) {
    const upserted = await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: project
    });
    console.log(`✓ Upserted project: ${upserted.title} (/work/${upserted.slug})`);
  }

  // Update order of any other projects to be after these two
  await prisma.project.updateMany({
    where: {
      slug: { notIn: ['jahzjournals', 'eduman'] },
      order: { lte: 2 }
    },
    data: {
      order: 3
    }
  });

  console.log('--- Case Studies Successfully Added ---');
}

addCaseStudies()
  .catch((e) => {
    console.error('Error adding case studies:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
