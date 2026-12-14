import React from 'react';
import { 
  IoLogoReact, 
  IoLogoNodejs, 
  IoLogoDocker, 
  IoLogoJavascript,
  IoLogoHtml5
} from 'react-icons/io5';
import { Container } from '../common/Container.jsx';

export function TrustStrip() {
  const technologies = [
    { name: 'React 18', icon: IoLogoReact, color: 'text-sky-500' },
    { name: 'Node.js & Express', icon: IoLogoNodejs, color: 'text-emerald-600' },
    { name: 'JavaScript ES6+', icon: IoLogoJavascript, color: 'text-amber-500' },
    { name: 'Docker & Dokku', icon: IoLogoDocker, color: 'text-blue-500' },
    { name: 'PostgreSQL', category: 'Database' },
    { name: 'Prisma ORM', category: 'Data Layer' },
    { name: 'Redis & BullMQ', category: 'Queues' },
    { name: 'Tailwind CSS', category: 'Styling' }
  ];

  return (
    <section className="py-10 border-y border-slate-200/80 bg-white/60">
      <Container>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">
            Core Technology Expertise
          </div>
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-7 gap-y-4">
            {technologies.map((tech) => {
              const Icon = tech.icon;
              return (
                <div key={tech.name} className="flex items-center gap-2 group">
                  {Icon ? (
                    <Icon className={`w-4 h-4 ${tech.color || 'text-brand-blue'} group-hover:scale-125 transition-transform`} />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-blue/60 group-hover:bg-brand-blue group-hover:scale-125 transition-all" />
                  )}
                  <span className="text-sm font-bold text-ink-800 group-hover:text-brand-blue transition-colors">
                    {tech.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
