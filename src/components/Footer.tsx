import React from 'react';
import { 
  LogIn, 
  ShieldCheck, 
  Phone, 
  Mail, 
  BookOpen, 
  FileText, 
  Activity, 
  LayoutGrid, 
  Headphones, 
  Building, 
  PhoneCall, 
  RotateCcw, 
  Gamepad2, 
  Cpu, 
  Server, 
  Globe, 
  Cloud, 
  Bot, 
  ArrowUp,
  Youtube
} from 'lucide-react';
import { AppData } from '../types';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

interface FooterProps {
  data: AppData;
  setIsAdminMode: (mode: boolean) => void;
}

export const Footer: React.FC<FooterProps> = ({ data, setIsAdminMode }) => {
  const brandName = data.settings.site_name && data.settings.site_name !== 'Untitled' ? data.settings.site_name : 'HectorHosting';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="pt-16 pb-12 border-t border-purple-900/30 bg-[#040307] text-slate-100 relative z-10 font-sans">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-12">
          
          {/* Left Column: Brand, Description, Contact, Socials (Col 5) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Logo + Tagline */}
            <div>
              <Link to="/" className="flex items-center gap-3 group">
                <Logo size={36} />
                <div className="flex flex-col">
                  <span className="font-extrabold text-xl tracking-tight text-white font-sans flex items-center gap-1.5">
                    Hector<span className="text-purple-400">Hosting</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    Indias Best Cloud Hosting <span className="text-amber-400 text-xs">⭐</span>
                  </span>
                </div>
              </Link>
              
              <p className="text-slate-400 font-normal leading-relaxed text-xs md:text-sm mt-4 max-w-md">
                HectorHosting delivers enterprise-grade hosting solutions with unmatched performance, reliability, and security. Built by developers, for developers.
              </p>
            </div>

            {/* Contact Cards */}
            <div className="space-y-3 max-w-sm">
              <div className="flex items-center gap-3.5 p-3.5 bg-[#090712] border border-purple-900/30 rounded-xl">
                <div className="p-2.5 bg-[#140f24] border border-purple-800/40 rounded-lg text-purple-400">
                  <Phone size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold text-white tracking-wide">
                    {data.settings.whatsapp_number || '+91 53 6235 0277'}
                  </div>
                  <div className="text-[11px] text-slate-400">Call Support Available</div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3.5 bg-[#090712] border border-purple-900/30 rounded-xl">
                <div className="p-2.5 bg-[#140f24] border border-purple-800/40 rounded-lg text-purple-400">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold text-white tracking-wide">
                    support@hectorhosting.com
                  </div>
                  <div className="text-[11px] text-slate-400">Get instant help</div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div>
              <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3 font-mono">
                Follow Us
              </h5>
              <div className="flex items-center gap-2.5">
                <a 
                  href="https://discord.gg" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  aria-label="Discord"
                  className="p-3 bg-[#090712] hover:bg-purple-900/40 border border-purple-900/40 hover:border-purple-500/50 rounded-lg text-purple-400 transition-all"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </a>
                <a 
                  href="https://youtube.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="p-3 bg-[#090712] hover:bg-purple-900/40 border border-purple-900/40 hover:border-purple-500/50 rounded-lg text-red-500 transition-all"
                >
                  <Youtube size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* Right Columns: Services, Support, Company & Legal (Col 7) */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-8">
            
            {/* SERVICES Column */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-5">
                SERVICES
              </h4>
              <ul className="space-y-3 text-xs">
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Gamepad2 size={14} className="text-purple-400 shrink-0" />
                    <span>Minecraft Hosting</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Gamepad2 size={14} className="text-purple-400 shrink-0" />
                    <span>Palworld Hosting</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Gamepad2 size={14} className="text-purple-400 shrink-0" />
                    <span>Hytale Hosting</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Cpu size={14} className="text-purple-400 shrink-0" />
                    <span>Environment Hosting</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Server size={14} className="text-purple-400 shrink-0" />
                    <span>VPS Hosting</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Globe size={14} className="text-purple-400 shrink-0" />
                    <span>Web Hosting</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Cloud size={14} className="text-purple-400 shrink-0" />
                    <span>Cloud Storage</span>
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Bot size={14} className="text-purple-400 shrink-0" />
                    <span>Discord Bot Hosting</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* SUPPORT Column */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-5">
                SUPPORT
              </h4>
              <ul className="space-y-3 text-xs">
                <li>
                  <Link to="/about" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <BookOpen size={14} className="text-purple-400 shrink-0" />
                    <span>Documentation</span>
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <FileText size={14} className="text-purple-400 shrink-0" />
                    <span>Blog</span>
                  </Link>
                </li>
                <li>
                  <Link to="/infrastructure" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Activity size={14} className="text-purple-400 shrink-0" />
                    <span>Server Status</span>
                  </Link>
                </li>
                <li>
                  <Link to="/portal" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <LayoutGrid size={14} className="text-purple-400 shrink-0" />
                    <span>Client Portal</span>
                  </Link>
                </li>
                <li>
                  <Link to="/portal" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Headphones size={14} className="text-purple-400 shrink-0" />
                    <span>Contact Support</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* COMPANY & LEGAL Column */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-5">
                COMPANY
              </h4>
              <ul className="space-y-3 text-xs mb-8">
                <li>
                  <Link to="/about" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <Building size={14} className="text-purple-400 shrink-0" />
                    <span>About Us</span>
                  </Link>
                </li>
                <li>
                  <Link to="/portal" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <PhoneCall size={14} className="text-purple-400 shrink-0" />
                    <span>Contact Us</span>
                  </Link>
                </li>
              </ul>

              <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono mb-4">
                LEGAL
              </h4>
              <ul className="space-y-3 text-xs">
                <li>
                  <Link to="/tos" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <FileText size={14} className="text-purple-400 shrink-0" />
                    <span>Terms of Service</span>
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <ShieldCheck size={14} className="text-purple-400 shrink-0" />
                    <span>Privacy Policy</span>
                  </Link>
                </li>
                <li>
                  <Link to="/refund" className="text-slate-400 hover:text-purple-300 transition-colors flex items-center gap-2">
                    <RotateCcw size={14} className="text-purple-400 shrink-0" />
                    <span>Refund Policy</span>
                  </Link>
                </li>
              </ul>
            </div>

          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-purple-900/30 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 font-mono">
          <div>
            © 2024-2026 {brandName} All rights reserved.
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-sm bg-emerald-400" />
              All Systems Operational
            </span>
            <span>•</span>
            <span>Developed by HectorWeb Technology</span>
            <button 
              onClick={() => setIsAdminMode(true)}
              className="hover:text-purple-400 transition-colors flex items-center gap-1 ml-2"
              title="Admin Panel"
            >
              <LogIn size={11} /> Admin
            </button>
          </div>
        </div>
      </div>

      {/* Floating Back to Top Button */}
      <button
        onClick={scrollToTop}
        aria-label="Back to Top"
        className="fixed bottom-6 right-6 z-50 p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-xl shadow-blue-900/40 transition-all hover:scale-105 active:scale-95"
      >
        <ArrowUp size={18} />
      </button>
    </footer>
  );
};



