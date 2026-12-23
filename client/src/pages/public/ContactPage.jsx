import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Clock, ShieldCheck } from 'lucide-react';
import { IoLogoWhatsapp, IoLogoLinkedin, IoLogoGithub, IoLogoTwitter } from 'react-icons/io5';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { ContactForm } from '../../components/public/ContactForm.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { useSiteSettings } from '../../hooks/useSettings.js';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || '';
  const { data: settings } = useSiteSettings();

  const contactEmail = settings?.contact_email || 'hello@jahzbuilds.com';
  const whatsapp = settings?.whatsapp || '+2348000000000';
  const linkedinUrl = settings?.linkedin_url || 'https://linkedin.com/in/jahsmine-aninta';

  return (
    <>
      <SEO
        title="Start a Project"
        description="Get in touch with Jahsmine Aninta to discuss your web application, MVP, or custom platform project."
        canonical="https://jahzbuilds.com/contact"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ContactPage',
              name: 'Start a Project — JahzBuilds',
              url: 'https://jahzbuilds.com/contact',
              description: 'Contact Jahsmine Aninta to discuss web applications, MVPs, or custom platform engineering.'
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jahzbuilds.com/' },
                { '@type': 'ListItem', position: 2, name: 'Contact', item: 'https://jahzbuilds.com/contact' }
              ]
            }
          ]
        }}
      />

      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Context Column */}
            <div className="lg:col-span-5 space-y-8">
              <SectionHeading
                eyebrow="Initiate Project"
                title="Let’s discuss your next milestone."
                description="Share some context about your product or website requirements. I review every submission personally and respond within 24 hours."
                className="mb-6"
              />

              {/* Guarantees */}
              <div className="space-y-4 pt-4 border-t border-slate-200">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-ink-900">Rapid Response</h4>
                    <p className="text-xs text-surface-muted leading-relaxed">
                      You will hear back directly from Jahsmine within 24 business hours.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-ink-900">Direct Collaboration</h4>
                    <p className="text-xs text-surface-muted leading-relaxed">
                      No account managers or junior pass-offs. You communicate directly with the engineer.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Alternative Channels */}
              <div className="pt-6 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Prefer direct communication?
                </h4>
                <div className="space-y-2.5 text-sm font-semibold">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="flex items-center gap-2.5 text-ink-800 hover:text-brand-blue transition-colors group"
                  >
                    <Mail className="w-4 h-4 text-brand-sky group-hover:scale-110 transition-transform" />
                    <span>{contactEmail}</span>
                  </a>
                  {whatsapp && (
                    <a
                      href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-ink-800 hover:text-emerald-600 transition-colors group"
                    >
                      <IoLogoWhatsapp className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-ink-800 hover:text-blue-600 transition-colors group"
                    >
                      <IoLogoLinkedin className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
                      <span>Message on LinkedIn</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Form Column */}
            <div className="lg:col-span-7">
              <ContactForm preselectedService={preselectedService} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
