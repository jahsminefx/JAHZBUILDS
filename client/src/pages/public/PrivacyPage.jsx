import React from 'react';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { SEO } from '../../components/common/SEO.jsx';

export function PrivacyPage() {
  return (
    <>
      <SEO
        title="Privacy Policy"
        description="Privacy policy and data protection practices for JahzBuilds."
        canonical="https://jahzbuilds.com/privacy"
      />

      <section className="py-16 sm:py-24">
        <Container size="narrow">
          <SectionHeading
            eyebrow="Legal & Privacy"
            title="Privacy Policy"
            description="Last updated: November 2026. How we handle and protect your inquiry data."
          />

          <div className="prose prose-slate max-w-none text-ink-800 leading-relaxed space-y-6 text-sm sm:text-base">
            <h3 className="text-lg font-bold text-ink-900">1. Information We Collect</h3>
            <p>
              When you submit a project inquiry through JahzBuilds, we collect your name, email address, optional phone/WhatsApp number, company name, service interest, budget, timeline, and brief. This information is collected solely to evaluate and communicate with you about your requested engineering project.
            </p>

            <h3 className="text-lg font-bold text-ink-900">2. How Information is Used</h3>
            <p>
              Your contact details are used strictly to reply to your inquiry, send confirmation emails via Brevo, and coordinate deliverables. We do not sell, rent, lease, or monetize your contact information under any circumstances.
            </p>

            <h3 className="text-lg font-bold text-ink-900">3. Cookies & Session Storage</h3>
            <p>
              The public portfolio website uses zero tracking or marketing cookies. An administrative session cookie (`token`) is used exclusively for authenticated admin management and is never set on public visitors.
            </p>

            <h3 className="text-lg font-bold text-ink-900">4. Third-Party Processors</h3>
            <p>
              We utilize select industry-standard infrastructure providers to deliver our services securely:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Cloudflare (DNS &amp; R2 Media Storage):</strong> DNS, DDoS protection, SSL encryption, and project media storage.</li>
              <li><strong>Brevo (Sendinblue):</strong> Transactional email delivery.</li>
            </ul>

            <h3 className="text-lg font-bold text-ink-900">5. Contact & Data Deletion Requests</h3>
            <p>
              If you wish to review or have your submitted inquiry data purged from our database, email <strong>hello@jahzbuilds.com</strong> and your record will be promptly removed.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
