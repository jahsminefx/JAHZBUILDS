import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Button } from '../common/Button.jsx';
import { Container } from '../common/Container.jsx';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { label: 'Work', path: '/work' },
    { label: 'Services', path: '/services' },
    { label: 'Training', path: '/training' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' }
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-bg/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <Container>
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link 
            to="/" 
            className="flex items-center group focus:outline-none focus:ring-2 focus:ring-brand-blue rounded-lg p-1"
            aria-label="JahzBuilds Homepage"
          >
            <img
              src="/JahzBuildslogo.png"
              alt="JahzBuilds — Building your digital presence"
              className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-colors duration-150 relative py-1 focus:outline-none focus:ring-2 focus:ring-brand-blue rounded ${
                  isActive(link.path)
                    ? 'text-brand-blue'
                    : 'text-ink-700 hover:text-ink-900'
                }`}
              >
                {link.label}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-blue rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Desktop Action Button */}
          <div className="hidden md:flex items-center gap-4">
            <Button
              to="/contact"
              variant="primary"
              size="sm"
              className="shadow-sm hover:shadow"
            >
              Start a project
              <ArrowUpRight className="w-4 h-4 ml-0.5" />
            </Button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 rounded-lg text-ink-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-blue transition-colors"
              aria-label={isOpen ? 'Close menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white/98 backdrop-blur-lg px-4 pt-4 pb-6 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-3 rounded-lg text-base font-semibold transition-colors ${
                  isActive(link.path)
                    ? 'bg-blue-50 text-brand-blue font-bold'
                    : 'text-ink-900 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-100 mt-2">
              <Button
                to="/contact"
                variant="orange"
                size="md"
                className="w-full justify-center shadow-md"
              >
                Start a project
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
