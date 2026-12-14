import React from 'react';
import { ArrowUpRight, CheckCircle2, Terminal, Code2, Sparkles } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';

export function Hero({ headline, subheadline }) {
  const displayHeadline = headline || "Modern websites for growing businesses.";
  const displaySubheadline = subheadline || "Building high-performance web applications, scalable backends, and bespoke digital platforms that turn visitors into loyal clients.";

  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32">
      {/* Background radial gradient accent */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-blue/10 via-brand-sky/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10" 
        aria-hidden="true" 
      />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Value Proposition & Call to Action */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Brand Statement Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-brand-blue text-xs sm:text-sm font-semibold tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
              <span>JahzBuilds — Building your digital presence</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-ink-900 tracking-tight leading-[1.1]">
              {displayHeadline}
            </h1>

            {/* Concise Supporting Value Proposition */}
            <p className="text-lg sm:text-xl text-surface-muted leading-relaxed max-w-xl">
              {displaySubheadline}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Button
                to="/contact"
                variant="orange"
                size="lg"
                className="shadow-md hover:shadow-lg transition-all"
              >
                Start a project
                <ArrowUpRight className="w-5 h-5 ml-1" />
              </Button>
              <Button
                to="/work"
                variant="outline"
                size="lg"
              >
                View case studies
              </Button>
            </div>

            {/* Trust Proof Points */}
            <div className="pt-6 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold text-ink-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-blue flex-shrink-0" />
                <span>Production-Ready Code</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-blue flex-shrink-0" />
                <span>Direct Engineer Access</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-blue flex-shrink-0" />
                <span>Zero Bloatware</span>
              </div>
            </div>
          </div>

          {/* Right Column: High-Quality Engineering Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Decorative background glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-blue to-brand-sky rounded-2xl blur-lg opacity-25" />
              
              {/* Terminal / Code Card */}
              <div className="relative bg-ink-900 rounded-xl border border-slate-800 shadow-2xl overflow-hidden text-left">
                {/* Window header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-950/60 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                    <Terminal className="w-3.5 h-3.5 text-brand-sky" />
                    <span>jahzbuilds.spec.js</span>
                  </div>
                  <div className="w-8" />
                </div>

                {/* Editor Content */}
                <div className="p-5 font-mono text-xs sm:text-sm text-slate-300 space-y-2.5 overflow-x-auto">
                  <p className="text-slate-500">// Engineering tailored digital platforms</p>
                  <p>
                    <span className="text-brand-sky">const</span>{' '}
                    <span className="text-white font-semibold">serviceScope</span> = {'{'}
                  </p>
                  <p className="pl-4">
                    <span className="text-slate-400">focus:</span>{' '}
                    <span className="text-emerald-300">"Conversion & Speed"</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-slate-400">stack:</span>{' '}
                    <span className="text-amber-300">["React", "Node", "PostgreSQL"]</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-slate-400">uptime:</span>{' '}
                    <span className="text-brand-sky">"Self-Hosted Dokku VPS"</span>,
                  </p>
                  <p className="pl-4">
                    <span className="text-slate-400">deliverable:</span>{' '}
                    <span className="text-emerald-300">"Production Excellence"</span>
                  </p>
                  <p>{'};'}</p>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      Status: Ready for deployment
                    </span>
                    <span className="font-sans font-semibold text-slate-300">By Jahz</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
