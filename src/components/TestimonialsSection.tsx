import React from 'react';
import { Gamepad2, Rocket, Zap, Server } from 'lucide-react';
import { Testimonial } from '../types';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

const renderLogoIcon = (logo: string) => {
  const l = (logo || '').toLowerCase();
  if (l.includes('game') || l.includes('🎮')) return <Gamepad2 className="text-purple-400" size={24} />;
  if (l.includes('rocket') || l.includes('🚀')) return <Rocket className="text-purple-300" size={24} />;
  if (l.includes('server')) return <Server className="text-emerald-400" size={24} />;
  return <Zap className="text-amber-400" size={24} />;
};

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
  return (
    <section id="customers" className="py-24 bg-[#07060b] border-t border-purple-900/30 relative overflow-hidden text-slate-100">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="max-w-2xl mb-16">
          <span className="text-xs uppercase tracking-[0.25em] font-bold text-purple-400 mb-3 block">
            Proven Reliability
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Trusted by Creators & Communities
          </h2>
          <p className="text-slate-400 text-sm md:text-base font-normal leading-relaxed">
            From heavy Minecraft network hubs to production Discord bots and business web apps, see why teams choose HectorHosting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div 
              key={t.id} 
              className="p-8 bg-[#120e20] border border-purple-900/40 rounded-2xl hover:border-purple-500/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 flex items-center justify-center bg-[#18132b] rounded-xl border border-purple-900/40">
                    {renderLogoIcon(t.logo)}
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-white">{t.name}</h4>
                    <p className="text-xs text-purple-400 font-mono mt-0.5">{t.server}</p>
                  </div>
                </div>

                <p className="text-xs md:text-sm text-slate-300 font-normal leading-relaxed mb-6">
                  "{t.note}"
                </p>
              </div>

              <div className="pt-4 border-t border-purple-900/30 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Verified Client</span>
                <span className="text-emerald-400 font-bold">100% Uptime</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
