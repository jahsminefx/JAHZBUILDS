import React from 'react';
import { Search, Compass, Cpu, Rocket } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { SectionHeading } from '../common/SectionHeading.jsx';

export function ProcessSection() {
  const steps = [
    {
      number: '01',
      title: 'Discover',
      icon: Search,
      description: 'We align on your commercial goals, user personas, technical requirements, and core success metrics before writing a single line of code.'
    },
    {
      number: '02',
      title: 'Design',
      icon: Compass,
      description: 'Architecting the database models, API contracts, component systems, and UX flows with clean typography and conversion in mind.'
    },
    {
      number: '03',
      title: 'Build',
      icon: Cpu,
      description: 'Writing clean, robust React and Node.js code with strict validation, asynchronous queue pipelines, and test coverage.'
    },
    {
      number: '04',
      title: 'Launch',
      icon: Rocket,
      description: 'Deploying to Contabo/Dokku with Cloudflare edge security, automated database backups, monitoring, and handoff documentation.'
    }
  ];

  return (
    <section className="py-20 lg:py-28 bg-white border-y border-slate-200/80">
      <Container>
        <SectionHeading
          eyebrow="The Workflow"
          title="A clear, predictable engineering process"
          description="No guesswork or surprise delays. Every project follows a structured methodology engineered for quality and speed."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div 
                key={step.number}
                className="relative bg-surface-bg rounded-2xl border border-slate-200/80 p-7 shadow-xs hover:border-brand-blue/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-200/60 text-slate-600">
                      Phase {step.number}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-ink-900 mb-3">{step.title}</h3>
                  <p className="text-sm text-surface-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
