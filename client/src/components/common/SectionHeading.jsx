import React from 'react';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = ''
}) {
  const alignment = {
    left: 'text-left',
    center: 'text-center mx-auto'
  };

  return (
    <div className={`mb-12 sm:mb-16 ${alignment[align]} ${className}`}>
      {eyebrow && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-brand-blue border border-blue-100 mb-3">
          {eyebrow}
        </div>
      )}
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink-900 tracking-tight leading-[1.15]">
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base sm:text-lg text-surface-muted leading-relaxed max-w-2xl ${align === 'center' ? 'mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </div>
  );
}
