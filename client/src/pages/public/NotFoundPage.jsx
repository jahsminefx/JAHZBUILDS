import React from 'react';
import { Home, ArrowLeft } from 'lucide-react';
import { Container } from '../../components/common/Container.jsx';
import { Button } from '../../components/common/Button.jsx';
import { SEO } from '../../components/common/SEO.jsx';

export function NotFoundPage() {
  return (
    <>
      <SEO title="Page Not Found" description="The requested page could not be found." noindex />
      <section className="py-24 sm:py-36 text-center">
        <Container size="narrow" className="space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-brand-blue font-extrabold text-2xl flex items-center justify-center mx-auto border border-blue-100">
            404
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-900 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-base sm:text-lg text-surface-muted max-w-md mx-auto leading-relaxed">
            The page or case study you’re looking for doesn’t exist or has been moved to a new URL.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Button to="/" variant="primary" size="md">
              <Home className="w-4 h-4 mr-1.5" />
              <span>Back to home</span>
            </Button>
            <Button to="/work" variant="outline" size="md">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span>View portfolio</span>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
