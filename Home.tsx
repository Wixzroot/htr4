import React from 'react';
import { Hero } from '../components/Hero';
import { FeatureBannersSection } from '../components/FeatureBannersSection';
import { GameHostingSection } from '../components/GameHostingSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { FaqSection } from '../components/FaqSection';
import { AppData } from '../types';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Zap, ShieldCheck, ChevronRight, Server, HardDrive } from 'lucide-react';

interface HomeProps {
  data: AppData;
  feedbackForm: { name: string; msg: string; rating: number };
  setFeedbackForm: (form: { name: string; msg: string; rating: number }) => void;
  submitFeedback: (e: React.FormEvent) => void;
}

export const Home: React.FC<HomeProps> = ({
  data,
}) => {
  return (
    <div className="bg-[#07060b]">
      <Hero settings={data.settings} />

      {/* Feature Banners Block (3.0GHz, 10Tbps, 98.4%) */}
      <FeatureBannersSection />

      {/* Game Hosting Showcase Section */}
      <GameHostingSection />
      
      {/* Infrastructure Teaser */}
      <section id="infrastructure" className="py-24 bg-[#07060b] border-t border-purple-900/30 relative overflow-hidden text-slate-100">

        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <span className="text-xs uppercase tracking-[0.25em] font-bold text-purple-400 mb-3 block">
                  Enterprise Infrastructure
                </span>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-6 leading-tight">
                  High Performance <br />
                  <span className="text-purple-400">Silicon-Grade Hardware</span>
                </h2>
                <p className="text-slate-400 font-normal leading-relaxed mb-8 max-w-lg text-sm md:text-base">
                  Power your websites, databases, and high-frequency game servers with dedicated single-core speed. Powered by AMD Ryzen™ 9 5950X processors and 10Gbps Anycast peering.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link 
                    to="/vps-hosting"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-purple-900/40 transition-all text-xs uppercase tracking-wider"
                  >
                    Explore VPS Hosting
                    <ArrowRight size={16} />
                  </Link>

                  <Link 
                    to="/infrastructure"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#120e20] border border-purple-900/40 text-slate-200 font-bold rounded-lg hover:bg-[#18132b] transition-all text-xs uppercase tracking-wider"
                  >
                    Global Datacenters
                    <ChevronRight size={16} />
                  </Link>
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Zap, label: 'Single Thread', val: '4.9 GHz Boost', desc: 'AMD Ryzen 9 5950X architecture' },
                { icon: HardDrive, label: 'NVMe Storage', val: '7,000 MB/s', desc: 'PCIe 4.0 ultra-low read latency' },
                { icon: ShieldCheck, label: 'DDoS Defense', val: 'Multi-Tbps', desc: 'Automated Layer 3/4/7 filter' },
                { icon: Server, label: 'Uptime SLA', val: '99.99%', desc: 'Guaranteed high-availability' },
              ].map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  className="p-6 bg-[#120e20] border border-purple-900/40 rounded-xl hover:border-purple-500/40 transition-all"
                >
                  <stat.icon className="text-purple-400 mb-3" size={22} />
                  <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">{stat.label}</div>
                  <div className="text-lg font-bold font-mono text-white mb-1">{stat.val}</div>
                  <p className="text-[11px] text-slate-400 leading-snug">{stat.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection testimonials={data.testimonials} />

      {/* Frequently Asked Questions Section */}
      <FaqSection 
        supportEmail={data.settings.support_email} 
        discordUrl={data.settings.discord_url} 
      />
    </div>
  );
};
