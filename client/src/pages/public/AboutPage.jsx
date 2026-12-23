import React from 'react';
import { 
  ArrowUpRight, 
  Zap, 
  ShieldCheck, 
  TrendingUp, 
  Mail, 
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import { 
  IoLogoGithub, 
  IoLogoLinkedin, 
  IoLogoTwitter, 
  IoLogoWhatsapp 
} from 'react-icons/io5';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { Button } from '../../components/common/Button.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { useSiteSettings } from '../../hooks/useSettings.js';

export function AboutPage() {
  const { data: settings } = useSiteSettings();

  const portraitUrl = settings?.about_portrait_url || '';
  const portraitPosition = settings?.about_portrait_position || 'center';
  const githubUrl = settings?.github_url || 'https://github.com/jahzbuilds';
  const linkedinUrl = settings?.linkedin_url || 'https://linkedin.com/in/jahsmine-aninta';
  const twitterUrl = settings?.twitter_url || 'https://x.com/jahzbuilds';
  const whatsapp = settings?.whatsapp || '+2348000000000';
  const contactEmail = settings?.contact_email || 'hello@jahzbuilds.com';

  const principles = [
    {
      icon: Zap,
      title: 'Performance-first',
      description: 'I build lean, responsive experiences that respect your visitors’ time and help your business make a strong first impression.'
    },
    {
      icon: ShieldCheck,
      title: 'Architectural integrity',
      description: 'Thoughtful data models, reliable validation, and maintainable systems create a foundation that can grow with your business.'
    },
    {
      icon: TrendingUp,
      title: 'Commercially minded',
      description: 'Every technical decision should support clarity, conversion, usability, and the real goals of the business.'
    }
  ];

  return (
    <>
      <SEO
        title="About Jahsmine Aninta"
        description="Learn more about Jahsmine Aninta ('Jahz'), full-stack engineer and founder of JahzBuilds."
        canonical="https://jahzbuilds.com/about"
        type="profile"
        image={portraitUrl || 'https://jahzbuilds.com/og-image.png'}
        imageAlt="Jahsmine Aninta, founder of JahzBuilds"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ProfilePage',
              name: 'About Jahsmine Aninta — JahzBuilds',
              url: 'https://jahzbuilds.com/about',
              mainEntity: {
                '@type': 'Person',
                name: 'Jahsmine Aninta',
                alternateName: 'Jahz',
                jobTitle: 'Full-Stack Engineer & Founder',
                url: 'https://jahzbuilds.com/about',
                worksFor: {
                  '@type': 'Organization',
                  name: 'JahzBuilds',
                  url: 'https://jahzbuilds.com'
                },
                ...(portraitUrl ? { image: portraitUrl } : {}),
                sameAs: [githubUrl, linkedinUrl, twitterUrl].filter(Boolean)
              }
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jahzbuilds.com/' },
                { '@type': 'ListItem', position: 2, name: 'About', item: 'https://jahzbuilds.com/about' }
              ]
            }
          ]
        }}
      />

      {/* Hero Section */}
      <section className="py-14 sm:py-20 lg:py-24 overflow-hidden">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            
            {/* Mobile-Only Heading (renders first on small screens) */}
            <div className="lg:hidden space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                THE ENGINEER
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-900 tracking-tight leading-tight">
                Building software that means business.
              </h1>
            </div>

            {/* Editorial Portrait Column (Order-2 on mobile, right column on desktop ~42% width) */}
            <div className="lg:col-span-5 lg:order-2 w-full max-w-md mx-auto lg:max-w-none">
              <div className="relative group mx-auto w-full">
                {/* Subtle blue architectural accent behind frame */}
                <div 
                  className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-brand-blue/20 via-brand-sky/15 to-transparent -z-10 blur-xs transition-opacity" 
                  aria-hidden="true"
                />
                <div 
                  className="absolute -bottom-2.5 -right-2.5 w-full h-full rounded-2xl border-2 border-brand-blue/20 -z-10 hidden sm:block" 
                  aria-hidden="true"
                />

                {/* Main Image Frame */}
                <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-900/5 shadow-elevated">
                  {portraitUrl ? (
                    <>
                      <img
                        src={portraitUrl}
                        alt="Jahsmine Aninta, founder of JahzBuilds."
                        loading="eager"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                        style={{ objectPosition: portraitPosition }}
                      />
                      {/* Subtle bottom gradient to guarantee rich contrast */}
                      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
                    </>
                  ) : (
                    /* Refined Editorial Placeholder Frame (no fake person/stock photo) */
                    <div className="w-full h-full flex flex-col items-center justify-between p-6 sm:p-8 bg-gradient-to-b from-slate-900 to-slate-950 text-white select-none">
                      {/* Technical Top Header */}
                      <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          <span>ENGINEERING LEAD</span>
                        </span>
                        <span className="text-slate-500">JAHZBUILDS</span>
                      </div>

                      {/* Center Architectural Monogram */}
                      <div className="my-auto text-center space-y-3">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-brand-blue/40 bg-brand-blue/15 backdrop-blur-xs flex items-center justify-center mx-auto shadow-inner">
                          <span className="text-4xl sm:text-5xl font-black text-white tracking-tighter">
                            JA
                          </span>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white tracking-tight">
                            Jahsmine Aninta
                          </h3>
                          <p className="text-xs text-sky-400 font-mono mt-0.5">
                            Full-Stack Architect &amp; Founder
                          </p>
                        </div>
                      </div>

                      {/* Bottom Status */}
                      <div className="w-full text-center py-2 px-3 rounded-lg bg-white/10 border border-white/15 text-[11px] font-medium text-slate-200">
                        Portrait configured via Admin Settings
                      </div>
                    </div>
                  )}

                  {/* High-Contrast Lower Identification Tag */}
                  <div className="absolute bottom-3 left-3 right-3 py-2.5 px-4 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 text-white flex items-center justify-between shadow-2xl">
                    <div>
                      <p className="text-sm font-bold text-white tracking-tight leading-tight">
                        Jahsmine Aninta
                      </p>
                      <p className="text-xs font-semibold text-sky-400 font-mono tracking-tight leading-tight mt-0.5">
                        Lead Engineer · JahzBuilds
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/90 border border-emerald-500/40 text-[11px] font-bold text-emerald-300 shadow-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Available</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Headline & Introductory Copy Column (~58% width) */}
            <div className="lg:col-span-7 lg:order-1 space-y-6">
              {/* Desktop-Only Heading */}
              <div className="hidden lg:block space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                  THE ENGINEER
                </span>
                <h1 className="text-4xl lg:text-5xl font-extrabold text-ink-900 tracking-tight leading-tight">
                  Building software that means business.
                </h1>
              </div>

              {/* Verified Editorial Narrative */}
              <div className="prose prose-slate max-w-none text-ink-800 leading-relaxed space-y-5 text-base sm:text-lg">
                <p>
                  Hi, I’m <strong>Jahsmine Aninta</strong>—most collaborators call me <strong>Jahz</strong>. I’m a full-stack engineer and product builder dedicated to transforming complex requirements into clean, fast, and commercially successful digital platforms.
                </p>
                <p>
                  I founded <strong>JahzBuilds</strong> around a simple premise: modern businesses shouldn’t have to choose between generic template builders that slow to a crawl and bloated enterprise agencies that take months to deliver an iteration.
                </p>
                <p>
                  My engineering practice centers around modern JavaScript, React, Node.js, and rock-solid relational architectures. When you collaborate with JahzBuilds, you work directly with the engineer designing your database, crafting your UI components, and configuring your production server.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Button to="/contact" variant="orange" size="lg" className="font-bold shadow-sm justify-center">
                  <span>Start a conversation</span>
                  <ArrowUpRight className="w-4 h-4 ml-1.5" />
                </Button>
                <Button to="/work" variant="outline" size="lg" className="font-bold justify-center">
                  <span>View case studies</span>
                </Button>
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* "How I build" Philosophy Section */}
      <section className="py-20 bg-slate-100/70 border-y border-slate-200/80">
        <Container>
          <SectionHeading
            eyebrow="ENGINEERING PRINCIPLES"
            title="How I build"
            description="Technical rigor meets commercial reality. Every architectural decision is guided by three non-negotiables."
            align="center"
            className="mb-14"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {principles.map((principle) => {
              const Icon = principle.icon;
              return (
                <div
                  key={principle.title}
                  className="bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-8 shadow-card hover:shadow-elevated transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center mb-6">
                      <Icon className="w-6 h-6 text-brand-blue" />
                    </div>
                    <h3 className="text-xl font-bold text-ink-900 mb-3 tracking-tight">
                      {principle.title}
                    </h3>
                    <p className="text-surface-muted text-sm leading-relaxed">
                      {principle.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Connection & Direct Channels Section */}
      <section className="py-20 lg:py-24 bg-white">
        <Container size="narrow">
          <div className="text-center space-y-4 mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
              DIRECT COMMUNICATION
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-900 tracking-tight">
              Connect directly with Jahz
            </h2>
            <p className="text-base sm:text-lg text-surface-muted max-w-xl mx-auto leading-relaxed">
              Whether you have a fully scoped technical brief or are exploring feasibility for a new build, reach out through whichever channel fits you best.
            </p>
          </div>

          {/* Accessible Direct Channel Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            {/* Email */}
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-4 p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all group focus:outline-none focus:ring-2 focus:ring-brand-blue"
              aria-label={`Send an email to ${contactEmail}`}
            >
              <div className="w-10 h-10 rounded-lg bg-sky-100 text-brand-blue flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <Mail className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Directly</p>
                <p className="text-sm font-bold text-ink-900 truncate">{contactEmail}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue group-hover:translate-x-0.5 transition-all" />
            </a>

            {/* WhatsApp */}
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-emerald-300 transition-all group focus:outline-none focus:ring-2 focus:ring-emerald-500"
                aria-label="Chat directly on WhatsApp"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <IoLogoWhatsapp className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">WhatsApp</p>
                  <p className="text-sm font-bold text-ink-900 truncate">{whatsapp}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </a>
            )}

            {/* LinkedIn */}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-blue-300 transition-all group focus:outline-none focus:ring-2 focus:ring-brand-blue"
                aria-label="Visit Jahsmine Aninta's LinkedIn profile"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-brand-blue flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <IoLogoLinkedin className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">LinkedIn</p>
                  <p className="text-sm font-bold text-ink-900 truncate">Jahsmine Aninta</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue group-hover:translate-x-0.5 transition-all" />
              </a>
            )}

            {/* GitHub */}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-400 transition-all group focus:outline-none focus:ring-2 focus:ring-ink-900"
                aria-label="Visit JahzBuilds on GitHub"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-200 text-ink-900 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <IoLogoGithub className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">GitHub</p>
                  <p className="text-sm font-bold text-ink-900 truncate">jahzbuilds</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-ink-900 group-hover:translate-x-0.5 transition-all" />
              </a>
            )}

            {/* X / Twitter */}
            {twitterUrl && (
              <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-sky-300 transition-all group focus:outline-none focus:ring-2 focus:ring-sky-500 sm:col-span-2"
                aria-label="Follow JahzBuilds on X"
              >
                <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-500 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <IoLogoTwitter className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">X (Twitter)</p>
                  <p className="text-sm font-bold text-ink-900 truncate">@jahzbuilds</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-500 group-hover:translate-x-0.5 transition-all" />
              </a>
            )}
          </div>

          {/* Primary Inbound Inquiry Call To Action */}
          <div className="text-center pt-6 border-t border-slate-100">
            <Button
              to="/contact"
              variant="orange"
              size="lg"
              className="font-bold shadow-md hover:shadow-lg transition-all"
            >
              <span>Start a conversation</span>
              <ArrowUpRight className="w-4 h-4 ml-1.5" />
            </Button>
            <p className="text-xs text-surface-muted mt-3">
              Expect a technical response directly from Jahz within 24 business hours.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
