import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowUpRight } from 'lucide-react';
import { 
  IoLogoGithub, 
  IoLogoLinkedin, 
  IoLogoTwitter, 
  IoLogoWhatsapp 
} from 'react-icons/io5';
import { Container } from '../common/Container.jsx';
import { useSiteSettings } from '../../hooks/useSettings.js';

export function Footer() {
  const { data: settings } = useSiteSettings();

  const currentYear = new Date().getFullYear();
  const contactEmail = settings?.contact_email || 'hello@jahzbuilds.com';
  const whatsapp = settings?.whatsapp || '+2348000000000';
  const linkedinUrl = settings?.linkedin_url || 'https://linkedin.com/in/jahsmine-aninta';
  const githubUrl = settings?.github_url || 'https://github.com/jahzbuilds';
  const twitterUrl = settings?.twitter_url || 'https://x.com/jahzbuilds';

  return (
    <footer className="bg-ink-900 text-white mt-auto border-t border-slate-800">
      <Container>
        <div className="py-16 lg:py-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center group">
              <div className="bg-white/95 px-2.5 py-1.5 rounded-xl shadow-xs hover:bg-white transition-all">
                <img
                  src="/JahzBuildslogo.png"
                  alt="JahzBuilds"
                  className="h-8 w-auto object-contain"
                />
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Building your digital presence. Modern, high-conversion web applications, custom platforms, and robust cloud architectures for ambitious businesses.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Available for select engineering projects</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-300 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/work" className="text-slate-300 hover:text-white transition-colors">
                  Portfolio & Work
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-slate-300 hover:text-white transition-colors">
                  Services & Pricing
                </Link>
              </li>
              <li>
                <Link to="/training" className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5">
                  <span>Academy Training</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-orange bg-orange-500/10 border border-orange-500/20 px-1.5 py-0.5 rounded">
                    Cohort 1
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-300 hover:text-white transition-colors">
                  About Jahz
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 hover:text-white transition-colors">
                  Get in Touch
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Socials */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Connect Directly
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors group"
                >
                  <Mail className="w-4 h-4 text-brand-sky group-hover:scale-110 transition-transform" />
                  <span>Email Me</span>
                </a>
              </li>
              {whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors group"
                  >
                    <IoLogoWhatsapp className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <span>WhatsApp</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors group"
                >
                  <IoLogoLinkedin className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors group"
                >
                  <IoLogoGithub className="w-4 h-4 text-slate-300 group-hover:scale-110 transition-transform" />
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                <a
                  href={twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors group"
                >
                  <IoLogoTwitter className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                  <span>X (Twitter)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Direct CTA */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Have a Project?
            </h4>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Ready to build something impactful? Let’s review your requirements and outline a delivery timeline.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-brand-blue hover:bg-blue-600 text-white text-sm font-semibold transition-all shadow-sm"
            >
              Start an inquiry
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {currentYear} JahzBuilds. All rights reserved. Crafted by Jahsmine Aninta.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/admin/login" className="hover:text-slate-300 transition-colors text-slate-500 hover:text-slate-400">
              Admin Portal
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
