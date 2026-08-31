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
}

export const Navbar: React.FC<NavbarProps> = ({ 
  settings, 
  toggleTheme,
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
      {/* Maintenance Mode Banner */}
      {settings.maintenance_mode && (
        <div className="bg-amber-600/90 text-white text-xs font-semibold py-2 px-4 text-center border-b border-amber-500/50 flex items-center justify-center gap-2 sticky top-0 z-[60]">
          <Shield className="animate-pulse text-amber-200" size={14} />
          <span>{settings.maintenance_message || 'System scheduled maintenance is currently active. All infrastructure servers remain online.'}</span>
        </div>
      )}

      {/* Top Announcement Alert Bar */}
      {settings.show_announcement && settings.announcement_text && !settings.maintenance_mode && (
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 text-purple-100 text-xs py-2 px-4 text-center border-b border-purple-500/30 font-medium flex items-center justify-center gap-2 sticky top-0 z-[60]">
          <Zap className="text-yellow-400 animate-pulse" size={13} />
          <span>{settings.announcement_text}</span>
        </div>
      )}

      <nav 
        className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
          settings.show_announcement || settings.maintenance_mode ? 'top-[33px]' : 'top-0'
        } ${
          scrolled 
            ? 'bg-[#07060b]/95 backdrop-blur-xl py-3 border-b border-purple-900/40 shadow-2xl' 
            : 'bg-[#07060b]/80 backdrop-blur-md py-4 border-b border-purple-900/20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <Logo size={38} className="group-hover:scale-105 transition-transform duration-200 drop-shadow-[0_0_12px_rgba(168,85,247,0.4)]" />
            <span className="text-xl font-extrabold tracking-tight text-white font-sans flex items-center gap-1">
              Hector<span className="text-purple-400">Hosting</span>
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
              <Link to="/game-servers" className="text-xs font-semibold text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 py-2">
                <Gamepad2 size={14} className="text-purple-400" /> Game Servers
                <ChevronDown size={14} className="text-slate-400" />
              </Link>

              <AnimatePresence>
                {activeDropdown === 'game' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-64 p-3 bg-[#120e20] border border-purple-900/40 rounded-xl shadow-2xl space-y-1 z-50"
                  >
                    <Link to="/game-servers" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Box size={16} className="text-emerald-400" />
                      <div>
                        <div className="font-bold">Minecraft Java & Bedrock</div>
                        <div className="text-[10px] text-slate-400">Pterodactyl, Spigot & Paper</div>
                      </div>
                    </Link>
                    <Link to="/game-servers" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Zap size={16} className="text-amber-400" />
                      <div>
                        <div className="font-bold">Palworld & Rust</div>
                        <div className="text-[10px] text-slate-400">High-RAM dedicated slots</div>
                      </div>
                    </Link>
                    <Link to="/game-servers" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Bot size={16} className="text-purple-400" />
                      <div>
                        <div className="font-bold">FiveM, Valheim & ARK</div>
                        <div className="text-[10px] text-slate-400">10Gbps DDoS Protected</div>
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
                <Server size={14} className="text-purple-400" /> Infrastructure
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
                    <Link to="/vps-hosting" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Cpu size={16} className="text-purple-400" />
                      <div>
                        <div className="font-bold">KVM VPS Hosting</div>
                        <div className="text-[10px] text-slate-400">Ryzen & EPYC India/Germany</div>
                      </div>
                    </Link>
                    <Link to="/discord-bot-hosting" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Bot size={16} className="text-emerald-400" />
                      <div>
                        <div className="font-bold">Discord Bot Hosting</div>
                        <div className="text-[10px] text-slate-400">Node.js, Python 24/7 Uptime</div>
                      </div>
                    </Link>
                    <Link to="/dedicated-servers" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-purple-950/50 text-xs text-slate-200 hover:text-purple-300 transition-colors">
                      <Server size={16} className="text-amber-400" />
                      <div>
                        <div className="font-bold">Bare Metal Dedicated</div>
                        <div className="text-[10px] text-slate-400">100% Unthrottled Silicon</div>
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

          {/* Right Controls: Currency Badge & Get Started Button */}
          <div className="hidden sm:flex items-center gap-4">
            {/* Indian Hosting INR Badge */}
            <div className="px-3 py-1.5 bg-[#0f0b1a] border border-purple-900/40 rounded-xl text-xs font-bold font-mono text-purple-300 flex items-center gap-1.5 shadow-inner">
              <span>🇮🇳</span>
              <span>INR (₹)</span>
            </div>

            {/* Get Started CTA */}
            <Link 
              to="/vps-hosting"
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
                <Link to="/game-servers" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Gamepad2 size={16} className="text-purple-400" /> Game Servers
                </Link>
                <Link to="/vps-hosting" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Cpu size={16} className="text-purple-400" /> KVM VPS Hosting
                </Link>
                <Link to="/discord-bot-hosting" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Bot size={16} className="text-purple-400" /> Discord Bot Hosting
                </Link>
                <Link to="/dedicated-servers" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Server size={16} className="text-purple-400" /> Dedicated Bare Metal
                </Link>
                <Link to="/about" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Building2 size={16} className="text-purple-400" /> Company & Network
                </Link>
                <Link to="/tos" onClick={() => setIsOpen(false)} className="text-sm font-bold flex items-center gap-2">
                  <Scale size={16} className="text-purple-400" /> Legal & SLA
                </Link>

                <div className="flex items-center justify-between pt-4 border-t border-purple-900/30">
                  <div className="px-3 py-1.5 bg-[#120e20] border border-purple-900/40 rounded-xl text-xs font-bold font-mono text-purple-300 flex items-center gap-1.5">
                    <span>🇮🇳</span>
                    <span>INR (₹)</span>
                  </div>

                  <Link 
                    to="/vps-hosting"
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


