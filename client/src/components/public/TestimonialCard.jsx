import React from 'react';
import { Star, Quote } from 'lucide-react';

export function TestimonialCard({ testimonial }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-8 shadow-card flex flex-col justify-between">
      <div>
        {/* Star Rating & Quote icon */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-1 text-amber-400">
            {[...Array(testimonial.rating || 5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400" />
            ))}
          </div>
          <Quote className="w-6 h-6 text-slate-200" />
        </div>

        {/* Content */}
        <p className="text-base text-ink-800 leading-relaxed italic mb-8">
          "{testimonial.content}"
        </p>
      </div>

      {/* Client Profile */}
      <div className="flex items-center gap-3.5 pt-6 border-t border-slate-100">
        {testimonial.avatarUrl ? (
          <img
            src={testimonial.avatarUrl}
            alt={testimonial.clientName}
            className="w-11 h-11 rounded-full object-cover border border-slate-200"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-ink-900 text-sm">
            {testimonial.clientName.charAt(0)}
          </div>
        )}
        <div>
          <div className="font-bold text-ink-900 text-sm">{testimonial.clientName}</div>
          <div className="text-xs text-surface-muted">
            {testimonial.clientRole} · {testimonial.company}
          </div>
        </div>
      </div>
    </div>
  );
}
