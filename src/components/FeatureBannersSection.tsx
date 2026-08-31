import React from 'react';
import { motion } from 'motion/react';
import serverRackBg from '../assets/images/server_rack_bg_1788180841750.jpg';

export const FeatureBannersSection: React.FC = () => {
  return (
    <section className="py-16 bg-[#07060b] text-slate-100 relative overflow-hidden">
      {/* Background Cyber Grid Accent */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="banner-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#9333ea" strokeWidth="0.5" strokeOpacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#banner-grid)" />
        </svg>
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10 space-y-4">
        {/* Banner 1: Server Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative rounded-lg overflow-hidden border border-purple-900/40 bg-[#0c0916] group"
        >
          {/* Background Server Graphic Overlay */}
          <div 
            className="absolute inset-0 opacity-20 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url(${serverRackBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0712] via-[#0c0916]/90 to-[#0a0712]" />

          <div className="relative z-10 grid md:grid-cols-12 items-center p-6 md:p-8 gap-6">
            {/* Left Stat Box */}
            <div className="md:col-span-4 pl-4 border-l-2 border-emerald-500">
              <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-slate-400 block mb-1">
                SERVER PERFORMANCE
              </span>
              <div className="text-4xl md:text-5xl font-black font-mono text-white tracking-tight">
                3.0GHz
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mt-1">
                HARDWARE OPTIONS
              </span>
            </div>

            {/* Right Text Description */}
            <div className="md:col-span-8">
              <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-normal">
                Our Minecraft plans are easy to understand. Budget plans are a good fit for small private servers, simple survival worlds, and lower player counts. Premium plans are better for bigger worlds, more plugins, more players, and people who want stronger performance and better protection from day one.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Banner 2: DDoS Security */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative rounded-lg overflow-hidden border border-purple-900/40 bg-[#0c0916] group"
        >
          <div 
            className="absolute inset-0 opacity-20 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url(${serverRackBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0712] via-[#0c0916]/90 to-[#0a0712]" />

          <div className="relative z-10 grid md:grid-cols-12 items-center p-6 md:p-8 gap-6">
            {/* Left Text Description */}
            <div className="md:col-span-8 order-2 md:order-1">
              <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-normal">
                Game hosting comes with DDoS protection and off-site backups. If your server breaks after an update, a bad plugin, or a world issue, you can restore a backup and get back online faster. That gives you a safer way to test changes without feeling like one mistake will ruin everything.
              </p>
            </div>

            {/* Right Stat Box */}
            <div className="md:col-span-4 order-1 md:order-2 md:text-right pr-4 md:border-r-2 border-rose-500 md:border-l-0 border-l-2 border-rose-500 pl-4 md:pl-0">
              <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-rose-400 block mb-1">
                DDOS SECURITY
              </span>
              <div className="text-4xl md:text-5xl font-black font-mono text-white tracking-tight">
                10Tbps
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mt-1">
                BY DEFAULT
              </span>
            </div>
          </div>
        </motion.div>

        {/* Banner 3: Guaranteed Uptime */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative rounded-lg overflow-hidden border border-purple-900/40 bg-[#0c0916] group"
        >
          <div 
            className="absolute inset-0 opacity-20 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url(${serverRackBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0712] via-[#0c0916]/90 to-[#0a0712]" />

          <div className="relative z-10 grid md:grid-cols-12 items-center p-6 md:p-8 gap-6">
            {/* Left Stat Box */}
            <div className="md:col-span-4 pl-4 border-l-2 border-emerald-500">
              <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-emerald-400 block mb-1">
                GUARANTEED UPTIME
              </span>
              <div className="text-4xl md:text-5xl font-black font-mono text-white tracking-tight">
                98.4%
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mt-1">
                SERVICE STACK
              </span>
            </div>

            {/* Right Text Description */}
            <div className="md:col-span-8">
              <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-normal">
                HectorHosting keeps things simple, but not empty. You can choose the service you need, understand what the plan gives you, and get support when you are stuck. That matters whether you are starting a Minecraft server for friends, hosting a Discord bot, or moving a website to something easier to manage.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Summary Blurb */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="pt-8 text-center max-w-2xl mx-auto"
        >
          <p className="text-slate-400 text-xs md:text-sm leading-relaxed font-normal">
            From Minecraft hosting to bot hosting and affordable VPS plans, HectorHosting is built for people who want clear features, easy setup, and support that stays helpful after they buy.
          </p>
          <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent mx-auto mt-6" />
        </motion.div>
      </div>
    </section>
  );
};
