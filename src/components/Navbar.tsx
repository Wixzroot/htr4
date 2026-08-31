import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, ChevronDown, Shield, Server, Gamepad2, Cpu, Building2, Scale, Home, Zap, Bot, Box } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings } from '../types';
import { ResourceDrawer } from './ResourceDrawer';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from './Logo';

interface NavbarProps {
  settings: Settings;
  toggleTheme: () => void;
  activeCurrency: 'USD' | 'INR' | 'EUR';
  setActiveCurrency: (currency: 'USD' | 'INR' | 'EUR') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  settings, 
  toggleTheme,
  activeCurrency,
  setActiveCurrency
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const siteTitle = settings.site_name && settings.site_name !== 'Untitled' ? settings.site_name : 'HectorHosting';

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-[#07060b]/95 backdrop-blur-xl py-3 border-b border-purple-900/40 shadow-2xl' 
            : 'bg-[#07060b]/80 backdrop-blur-md py-4 border-b border-purple-900/20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <Logo size={38} className="group-hover:scale-105 transition-transform duration-200 drop-shadow-[0_0_12px_rgba(168,85,247,0.4)]" />
            <span className="text-xl font-extrabold tracking-tight text-white font-sans flex items-center gap-1.5">
              {siteTitle}
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-500/30 font-semibold uppercase tracking-wider">
                Cloud
              </span>
            </span>
          </Link>

          {/* Desktop Links with Dropdowns */}
          <div className="hidden lg:flex items-center gap-6">
            <Link 
              to="/" 
              className="text-xs font-semibold text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 py-2"
            >
              <Home size={14} className="text-purple-400" /> Home
            </Link>

            {/* Game Hosting Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('game')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="text-xs font-semibold text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 py-2">
                <Gamepad2 size={14} className="text-purple-400" /> Game Hosting
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              <AnimatePresence>
                {activeDropdown === 'game' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-64 p-3 bg-[#120e20] border border-purple-900/40 rounded-xl shadow-2xl space-y-1 z-50"
                  >
                    <Link to="/plans" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Box size={16} className="text-emerald-400" />
                      <div>
                        <div className="font-bold">Minecraft Hosting</div>
                        <div className="text-[10px] text-slate-400">Pterodactyl, Spigot & Forge</div>
                      </div>
                    </Link>
                    <Link to="/plans" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Bot size={16} className="text-purple-400" />
                      <div>
                        <div className="font-bold">Discord Bot Hosting</div>
                        <div className="text-[10px] text-slate-400">Node.js, Python & Java 24/7</div>
                      </div>
                    </Link>
                    <Link to="/plans" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Zap size={16} className="text-amber-400" />
                      <div>
                        <div className="font-bold">Rust & Palworld</div>
                        <div className="text-[10px] text-slate-400">High-RAM dedicated slots</div>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Other Hosting Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('other')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="text-xs font-semibold text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 py-2">
                <Server size={14} className="text-purple-400" /> Other Hosting
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              <AnimatePresence>
                {activeDropdown === 'other' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-64 p-3 bg-[#120e20] border border-purple-900/40 rounded-xl shadow-2xl space-y-1 z-50"
                  >
                    <Link to="/plans" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Cpu size={16} className="text-purple-400" />
                      <div>
                        <div className="font-bold">KVM VPS Hosting</div>
                        <div className="text-[10px] text-slate-400">Ryzen & EPYC India/Germany</div>
                      </div>
                    </Link>
                    <Link to="/plans" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Server size={16} className="text-slate-300" />
                      <div>
                        <div className="font-bold">Web Hosting</div>
                        <div className="text-[10px] text-slate-400">cPanel / DirectAdmin SSL</div>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Company Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('company')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="text-xs font-semibold text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 py-2">
                <Building2 size={14} className="text-purple-400" /> Company
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              <AnimatePresence>
                {activeDropdown === 'company' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-56 p-3 bg-[#120e20] border border-purple-900/40 rounded-xl shadow-2xl space-y-1 z-50"
                  >
                    <Link to="/about" className="block p-2 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 font-bold hover:text-purple-300">About Us</Link>
                    <Link to="/infrastructure" className="block p-2 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 font-bold hover:text-purple-300">Global Network</Link>
                    <button onClick={() => setIsDrawerOpen(true)} className="w-full text-left p-2 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 font-bold hover:text-purple-300">Resource Specs</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Legal Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('legal')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="text-xs font-semibold text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 py-2">
                <Scale size={14} className="text-purple-400" /> Legal
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              <AnimatePresence>
                {activeDropdown === 'legal' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-48 p-3 bg-[#120e20] border border-purple-900/40 rounded-xl shadow-2xl space-y-1 z-50"
                  >
                    <Link to="/tos" className="block p-2 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 font-bold hover:text-purple-300">Terms of Service</Link>
                    <Link to="/privacy" className="block p-2 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 font-bold hover:text-purple-300">Privacy Policy</Link>
                    <Link to="/refund" className="block p-2 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 font-bold hover:text-purple-300">Refund Policy</Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Controls: Currency Switcher & Get Started Button */}
          <div className="hidden sm:flex items-center gap-4">
            {/* Currency Pill Switcher */}
            <div className="flex bg-[#0f0b1a] border border-purple-900/40 rounded-xl p-1 shadow-inner">
              <button
                onClick={() => setActiveCurrency('USD')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold font-mono transition-all ${
                  activeCurrency === 'USD'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                $ USD
              </button>
              <button
                onClick={() => setActiveCurrency('INR')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold font-mono transition-all ${
                  activeCurrency === 'INR'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                ₹ INR
              </button>
            </div>

            {/* Get Started CTA */}
            <Link 
              to="/plans"
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-900/40 transition-all flex items-center gap-2 hover:scale-[1.02]"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden p-2 text-slate-300 hover:text-white"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#0d0a16] border-b border-purple-900/40 overflow-hidden"
            >
              <div className="px-6 py-6 flex flex-col gap-4 text-slate-200">
                <Link to="/" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Home size={16} className="text-purple-400" /> Home
                </Link>
                <Link to="/plans" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Gamepad2 size={16} className="text-purple-400" /> Game Hosting Plans
                </Link>
                <Link to="/plans" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Server size={16} className="text-purple-400" /> VPS & Web Hosting
                </Link>
                <Link to="/about" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Building2 size={16} className="text-purple-400" /> Company & Network
                </Link>
                <Link to="/tos" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Scale size={16} className="text-purple-400" /> Legal & SLA
                </Link>
                <Link to="/portal" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2 text-purple-400">
                  <Shield size={16} /> Client Portal
                </Link>

                <div className="flex items-center justify-between pt-4 border-t border-purple-900/30">
                  <div className="flex bg-[#120e20] border border-purple-900/40 rounded-xl p-1">
                    <button
                      onClick={() => setActiveCurrency('USD')}
                      className={`px-3 py-1 text-xs font-bold font-mono rounded-lg ${activeCurrency === 'USD' ? 'bg-purple-600 text-white' : 'text-slate-400'}`}
                    >
                      $ USD
                    </button>
                    <button
                      onClick={() => setActiveCurrency('INR')}
                      className={`px-3 py-1 text-xs font-bold font-mono rounded-lg ${activeCurrency === 'INR' ? 'bg-purple-600 text-white' : 'text-slate-400'}`}
                    >
                      ₹ INR
                    </button>
                  </div>

                  <Link 
                    to="/plans"
                    onClick={() => setIsOpen(false)}
                    className="px-5 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl"
                  >
                    Get Started
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      <ResourceDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
};


