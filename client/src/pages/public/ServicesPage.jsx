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
