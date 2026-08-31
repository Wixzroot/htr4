import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight, Star, Server, Cpu, Box, Bot, Code, ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Settings } from '../types';

interface HeroProps {
  settings: Settings;
  activeCurrency?: 'USD' | 'INR' | 'EUR';
}

export const Hero: React.FC<HeroProps> = ({ settings, activeCurrency = 'INR' }) => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPrice = (inrVal: number) => {
    if (activeCurrency === 'USD') return `$${(inrVal / 83).toFixed(2)}`;
    if (activeCurrency === 'EUR') return `€${(inrVal / 90).toFixed(2)}`;
    return `₹${inrVal}`;
  };

  const brandName = settings.site_name && settings.site_name !== 'Untitled' ? settings.site_name : 'HectorHosting';

  return (
    <section className="relative min-h-[92vh] bg-[#07060b] text-slate-100 pt-32 pb-16 px-6 overflow-hidden">
      {/* Background Subtle Purple/Silver Contour Wave Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-25 z-0">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <path d="M-100,200 Q400,600 1200,100 T2400,800" fill="none" stroke="#9333ea" strokeWidth="1.5" />
          <path d="M-200,400 Q600,100 1400,700 T2600,200" fill="none" stroke="#c084fc" strokeWidth="1" />
          <path d="M0,800 Q800,300 1600,900" fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="6 6" opacity="0.4" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Main Hero Split Grid */}
        <div className="grid lg:grid-cols-12 gap-12 items-center mb-16">
          {/* Left Column: Headline & Subheading */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Rating Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#120e20] border border-purple-900/40 text-xs font-semibold text-slate-200 shadow-sm"
            >
              <div className="flex text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-slate-300 font-mono text-[11px] ml-1">4.9 · 147 RATINGS</span>
            </motion.div>

            {/* Headline with Purple/Silver Accent Line */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] font-sans">
                <span className="relative inline-block">
                  Best
                  <span className="absolute bottom-1 left-0 w-full h-[5px] bg-gradient-to-r from-purple-500 via-c084fc to-slate-200 rounded-full" />
                </span>{' '}
                Minecraft <br />
                Hosting in India
              </h1>
            </motion.div>

            {/* Subtitle Description */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-slate-400 text-sm md:text-base font-normal leading-relaxed max-w-xl"
            >
              {brandName} gives you Minecraft hosting, bot hosting, web hosting, and affordable VPS plans in one place. We keep the plans clear, the setup simple, and the support fast. You get DDoS protection, off-site backups, and easy panels, so you can spend more time building your server, site, or bot and less time fixing small problems.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link 
                to="/plans"
                className="px-6 py-3.5 bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white font-bold text-sm rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-purple-900/40"
              >
                Get Started Now
                <ChevronRight size={18} />
              </Link>

              <Link 
                to="/portal"
                className="px-6 py-3.5 bg-[#120e20] hover:bg-[#1a142e] border border-purple-900/40 text-slate-200 hover:text-white font-bold text-sm rounded-lg transition-all"
              >
                Register Account
              </Link>
            </motion.div>
          </div>

          {/* Right Column: 3D Isometric Purple & Silver Server Stack Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 flex justify-center lg:justify-end relative"
          >
            <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center">
              {/* Purple Ambient Glow */}
              <div className="absolute inset-0 bg-purple-600/20 blur-[100px] rounded-full pointer-events-none" />

              {/* Vector 3D Isometric Purple & Silver Blocks Art */}
              <svg viewBox="0 0 500 500" className="w-full h-full drop-shadow-2xl">
                {/* Tower 1 - Left Stack (Purple & Metallic Silver) */}
                <g transform="translate(130, 160)">
                  {/* Top Cube */}
                  <polygon points="80,0 150,40 80,80 10,40" fill="#c084fc" />
                  <polygon points="10,40 80,80 80,140 10,100" fill="#9333ea" />
                  <polygon points="80,80 150,40 150,100 80,140" fill="#7e22ce" />

                  {/* Middle Cube */}
                  <polygon points="80,70 150,110 80,150 10,110" fill="#e2e8f0" />
                  <polygon points="10,110 80,150 80,210 10,170" fill="#94a3b8" />
                  <polygon points="80,150 150,110 150,170 80,210" fill="#64748b" />

                  {/* Bottom Cube */}
                  <polygon points="80,140 150,180 80,220 10,180" fill="#c084fc" />
                  <polygon points="10,180 80,220 80,280 10,240" fill="#9333ea" />
                  <polygon points="80,220 150,180 150,240 80,280" fill="#6b21a8" />
                </g>

                {/* Tower 2 - Right Stack (Silver & Purple Accent) */}
                <g transform="translate(260, 90)">
                  {/* Top Cube */}
                  <polygon points="80,0 150,40 80,80 10,40" fill="#f1f5f9" />
                  <polygon points="10,40 80,80 80,140 10,100" fill="#cbd5e1" />
                  <polygon points="80,80 150,40 150,100 80,140" fill="#94a3b8" />

                  {/* Middle Cube */}
                  <polygon points="80,70 150,110 80,150 10,110" fill="#d8b4fe" />
                  <polygon points="10,110 80,150 80,210 10,170" fill="#a855f7" />
                  <polygon points="80,150 150,110 150,170 80,210" fill="#7e22ce" />

                  {/* Bottom Cube */}
                  <polygon points="80,140 150,180 80,220 10,180" fill="#f8fafc" />
                  <polygon points="10,180 80,220 80,280 10,240" fill="#cbd5e1" />
                  <polygon points="80,220 150,180 150,240 80,280" fill="#94a3b8" />
                </g>
              </svg>
            </div>
          </motion.div>
        </div>

        {/* Floating Service Cards Row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {/* Card 1: Minecraft Hosting */}
          <Link 
            to="/plans" 
            className="p-5 bg-[#120e20]/90 border border-purple-900/40 hover:border-purple-500/60 rounded-xl transition-all group flex flex-col justify-between hover:bg-[#18132b]"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-950/60 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Box size={20} />
              </div>
              <div className="flex gap-1 text-slate-600 group-hover:text-purple-300 transition-colors">
                <span>•</span><span>•</span>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-1 group-hover:text-purple-300 transition-colors">
                Minecraft Hosting
              </h3>
              <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 mb-4">
                Budget and premium Minecraft hosting with Pterodactyl Panel
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-purple-900/30">
                <span className="text-sm font-extrabold text-white font-mono">
                  {getPrice(149)} <span className="text-[10px] text-slate-500 font-normal">/month</span>
                </span>
                <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 group-hover:text-purple-300 transition-all" />
              </div>
            </div>
          </Link>

          {/* Card 2: VPS Hosting */}
          <Link 
            to="/plans" 
            className="p-5 bg-[#120e20]/90 border border-purple-900/40 hover:border-purple-500/60 rounded-xl transition-all group flex flex-col justify-between hover:bg-[#18132b]"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-purple-950/60 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Server size={20} />
              </div>
              <div className="flex gap-1 text-slate-600 group-hover:text-purple-300 transition-colors">
                <span>•</span><span>•</span>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-1 group-hover:text-purple-300 transition-colors">
                VPS Hosting
              </h3>
              <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 mb-4">
                India and Germany VPS hosting with full root access
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-purple-900/30">
                <span className="text-sm font-extrabold text-white font-mono">
                  {getPrice(349)} <span className="text-[10px] text-slate-500 font-normal">/month</span>
                </span>
                <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 group-hover:text-purple-300 transition-all" />
              </div>
            </div>
          </Link>

          {/* Card 3: Web Hosting */}
          <Link 
            to="/plans" 
            className="p-5 bg-[#120e20]/90 border border-purple-900/40 hover:border-purple-500/60 rounded-xl transition-all group flex flex-col justify-between hover:bg-[#18132b]"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-slate-800/80 border border-slate-600/40 flex items-center justify-center text-slate-200">
                <Code size={20} />
              </div>
              <div className="flex gap-1 text-slate-600 group-hover:text-purple-300 transition-colors">
                <span>•</span><span>•</span>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-1 group-hover:text-purple-300 transition-colors">
                Web Hosting
              </h3>
              <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 mb-4">
                Finland-based cPanel hosting with global latency optimization
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-purple-900/30">
                <span className="text-sm font-extrabold text-white font-mono">
                  {getPrice(99)} <span className="text-[10px] text-slate-500 font-normal">/month</span>
                </span>
                <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 group-hover:text-purple-300 transition-all" />
              </div>
            </div>
          </Link>

          {/* Card 4: Discord Bot */}
          <Link 
            to="/plans" 
            className="p-5 bg-[#120e20]/90 border border-purple-900/40 hover:border-purple-500/60 rounded-xl transition-all group flex flex-col justify-between hover:bg-[#18132b]"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-950/60 border border-indigo-500/20 flex items-center justify-center text-purple-300">
                <Bot size={20} />
              </div>
              <div className="flex gap-1 text-slate-600 group-hover:text-purple-300 transition-colors">
                <span>•</span><span>•</span>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-1 group-hover:text-purple-300 transition-colors">
                Discord Bot
              </h3>
              <p className="text-[11px] text-slate-400 leading-snug line-clamp-2 mb-4">
                Frankfurt and Washington D.C. bot hosting with backup security
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-purple-900/30">
                <span className="text-sm font-extrabold text-white font-mono">
                  {getPrice(30)} <span className="text-[10px] text-slate-500 font-normal">/month</span>
                </span>
                <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-1 group-hover:text-purple-300 transition-all" />
              </div>
            </div>
          </Link>
        </motion.div>
      </div>

      {/* Floating Scroll to Top Square Button */}
      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 w-10 h-10 bg-purple-600 hover:bg-purple-500 text-white rounded-lg shadow-xl flex items-center justify-center transition-all hover:scale-105"
          title="Scroll to top"
        >
          <ArrowUp size={20} />
        </motion.button>
      )}
    </section>
  );
};


