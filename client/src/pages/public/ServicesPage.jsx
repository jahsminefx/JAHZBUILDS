import React from 'react';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { ServiceCard } from '../../components/public/ServiceCard.jsx';
import { ProcessSection } from '../../components/public/ProcessSection.jsx';
import { CardSkeleton } from '../../components/common/LoadingState.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { usePublicServices } from '../../hooks/useSettings.js';

export function ServicesPage() {
  const { data: services, isLoading } = usePublicServices();

  return (
    <>
      <SEO
        title="Services & Capabilities"
        description="Comprehensive full-stack engineering services: React web applications, custom business portals, and resilient API architectures."
        canonical="https://jahzbuilds.com/services"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Service',
              name: 'Full-Stack Web Engineering Services',
              url: 'https://jahzbuilds.com/services',
              description: 'React web applications, modern business websites, custom portals, and scalable REST API architectures.',
              provider: {
                '@type': 'ProfessionalService',
                name: 'JahzBuilds',
                url: 'https://jahzbuilds.com'
              }
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jahzbuilds.com/' },
                { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://jahzbuilds.com/services' }
              ]
            }
          ]
        }}
      />

      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Offerings"
            title="Engineering Services & Process"
            description="Tailored software development crafted for speed, scalability, and long-term maintainability."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {isLoading ? (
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

      {/* Process Deep Dive */}
      <ProcessSection />
    </>
  );
}
