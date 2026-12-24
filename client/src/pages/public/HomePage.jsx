import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { Hero } from '../../components/public/Hero.jsx';
import { TrustStrip } from '../../components/public/TrustStrip.jsx';
import { ProjectCard } from '../../components/public/ProjectCard.jsx';
import { ServiceCard } from '../../components/public/ServiceCard.jsx';
import { ProcessSection } from '../../components/public/ProcessSection.jsx';
import { TestimonialCard } from '../../components/public/TestimonialCard.jsx';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { Button } from '../../components/common/Button.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { useFeaturedProjects } from '../../hooks/useProjects.js';
import { usePublicServices, usePublicTestimonials, useSiteSettings } from '../../hooks/useSettings.js';
import { CardSkeleton } from '../../components/common/LoadingState.jsx';

export function HomePage() {
  const { data: featuredProjects, isLoading: loadingProjects } = useFeaturedProjects();
  const { data: services, isLoading: loadingServices } = usePublicServices();
  const { data: testimonials } = usePublicTestimonials();
  const { data: settings } = useSiteSettings();

  const socialLinks = [
    settings?.github_url,
    settings?.linkedin_url,
    settings?.twitter_url
  ].filter(Boolean);

  return (
    <>
      <SEO
        title="JahzBuilds — Modern Websites & Full-Stack Engineering by Jahsmine Aninta"
        exactTitle
        description={settings?.hero_subheadline || 'High-performance web applications, scalable backends, and bespoke digital platforms engineered by Jahsmine Aninta.'}
        canonical="https://jahzbuilds.com/"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': 'https://jahzbuilds.com/#website',
              name: 'JahzBuilds',
              url: 'https://jahzbuilds.com',
              description: 'Modern websites for growing businesses engineered by Jahsmine Aninta.'
            },
            {
              '@type': 'ProfessionalService',
              '@id': 'https://jahzbuilds.com/#business',
              name: 'JahzBuilds',
              url: 'https://jahzbuilds.com',
              logo: 'https://jahzbuilds.com/JahzBuildslogo.png',
              image: 'https://jahzbuilds.com/og-image.png',
              description: 'High-performance web applications, scalable APIs, and bespoke digital platforms.',
              founder: { '@id': 'https://jahzbuilds.com/#founder' },
              ...(socialLinks.length ? { sameAs: socialLinks } : {})
            },
            {
              '@type': 'Person',
              '@id': 'https://jahzbuilds.com/#founder',
              name: 'Jahsmine Aninta',
              alternateName: 'Jahz',
              jobTitle: 'Full-Stack Engineer & Founder',
              url: 'https://jahzbuilds.com/about',
              ...(socialLinks.length ? { sameAs: socialLinks } : {})
            }
          ]
        }}
      />

      {/* 1. Hero */}
      <Hero
        headline={settings?.hero_headline}
        subheadline={settings?.hero_subheadline}
      />

      {/* 2. Trust Strip */}
      <TrustStrip />

      {/* 3. Featured Projects */}
      <section className="py-20 lg:py-28">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
            <SectionHeading
              eyebrow="Selected Work"
              title="Recent case studies"
              description="A preview of full-stack platforms engineered with high performance and measurable reliability."
              className="mb-0"
            />
            <Link
              to="/work"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:text-blue-700 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <span>View all projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loadingProjects ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : featuredProjects && featuredProjects.length > 0 ? (
              featuredProjects.slice(0, 3).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))
            ) : null}
          </div>
        </Container>
      </section>

      {/* 4. Services */}
      <section className="py-20 lg:py-28 bg-slate-100/60 border-t border-slate-200/80">
        <Container>
          <SectionHeading
            eyebrow="Capabilities"
            title="Services engineered for growth"
            description="Bespoke engineering solutions covering user experience, robust API architectures, and scalable cloud hosting."
            align="center"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loadingServices ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : services && services.length > 0 ? (
              services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))
            ) : null}
          </div>
        </Container>
      </section>

      {/* 5. Process */}
      <ProcessSection />

      {/* 6. Testimonial */}
      {testimonials && testimonials.length > 0 && (
        <section className="py-20 lg:py-28 bg-surface-bg">
          <Container size="narrow">
            <SectionHeading
              eyebrow="Client Feedback"
              title="What collaborators say"
              align="center"
            />
            <TestimonialCard testimonial={testimonials[0]} />
          </Container>
        </section>
      )}

      {/* 7. Final Call to Action */}
      <section className="py-20 lg:py-28 bg-ink-900 text-white relative overflow-hidden">
        <div 
          className="absolute -top-24 right-0 w-96 h-96 bg-brand-blue/20 rounded-full blur-3xl pointer-events-none" 
          aria-hidden="true" 
        />
        <Container size="narrow" className="text-center relative z-10 space-y-6">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-slate-800 text-brand-sky text-xs font-bold uppercase tracking-wider border border-slate-700">
            Start Your Build
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Have a project in mind? <br className="hidden sm:inline" />
            Let’s build something remarkable.
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
            Whether you need a full MVP built from scratch or a high-conversion platform redesign, I’m ready to help you execute.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              to="/contact"
              variant="orange"
              size="lg"
              className="shadow-md hover:shadow-lg w-full sm:w-auto font-bold"
            >
              Start an inquiry
              <ArrowUpRight className="w-5 h-5 ml-1" />
            </Button>
            <Button
              to="/services"
              variant="outline"
              size="lg"
              className="border-slate-700 text-white hover:bg-slate-800 hover:border-slate-600 bg-transparent w-full sm:w-auto"
            >
              Explore service details
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
