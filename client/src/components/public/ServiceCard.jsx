import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Layers, Monitor, Server, ArrowRight } from 'lucide-react';

const iconMap = {
  Layers: Layers,
  Monitor: Monitor,
  Server: Server
};

export function ServiceCard({ service }) {
  const IconComponent = iconMap[service.icon] || Layers;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-8 shadow-card hover:shadow-elevated transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Service Icon */}
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center mb-6 border border-blue-100 shadow-xs">
          <IconComponent className="w-6 h-6" />
        </div>

        {/* Title & Short Description */}
        <h3 className="text-xl font-bold text-ink-900 mb-3">{service.title}</h3>
        <p className="text-sm text-surface-muted leading-relaxed mb-6">
          {service.shortDescription}
        </p>

        {/* Deliverables Checklist */}
        {service.deliverables && service.deliverables.length > 0 && (
          <div className="space-y-2.5 mb-8">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Key Deliverables
            </div>
            <ul className="space-y-2 text-sm text-ink-800">
              {service.deliverables.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action CTA */}
      <div className="pt-6 border-t border-slate-100">
        <Link
          to={`/contact?service=${encodeURIComponent(service.title)}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:text-blue-700 transition-colors"
        >
          <span>Discuss this service</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
