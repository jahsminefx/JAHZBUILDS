import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Briefcase, 
  MessageSquareQuote, 
  Inbox, 
  Settings, 
  ExternalLink 
} from 'lucide-react';

export function AdminSidebar({ isOpen, onClose }) {
  const location = useLocation();

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Inquiries', path: '/admin/inquiries', icon: Inbox },
    { label: 'Projects', path: '/admin/projects', icon: FolderKanban },
    { label: 'Services', path: '/admin/services', icon: Briefcase },
    { label: 'Testimonials', path: '/admin/testimonials', icon: MessageSquareQuote },
    { label: 'Site Settings', path: '/admin/settings', icon: Settings },
  ];

  const isActive = (path) => {
    if (path === '/admin/dashboard') return location.pathname === '/admin/dashboard';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-30 bg-ink-900/50 md:hidden" 
          onClick={onClose} 
          aria-hidden="true" 
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-40 w-64 bg-ink-900 text-white flex flex-col transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Logo header */}
        <div className="h-16 flex items-center px-5 border-b border-slate-800 justify-between">
          <div className="bg-white/95 px-2.5 py-1 rounded-lg flex items-center">
            <img src="/JahzBuildslogo.png" alt="JahzBuilds" className="h-6 w-auto object-contain" />
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-sky/20 text-brand-sky uppercase">
            Admin
          </span>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto" aria-label="Admin Navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  active 
                    ? 'bg-brand-blue text-white shadow-sm' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom link to view live site */}
        <div className="p-4 border-t border-slate-800">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </>
  );
}
