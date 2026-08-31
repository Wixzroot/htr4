import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Shield, Globe } from 'lucide-react';
import { AppData, Plan } from '../types';
import { PlanCard } from '../components/PlanCard';

interface PlansPageProps {
  data: AppData;
  activeCurrency: 'USD' | 'INR' | 'EUR';
  setActiveCurrency: (c: 'USD' | 'INR' | 'EUR') => void;
  handleOrder: (plan: Plan) => void;
}

export const PlansPage: React.FC<PlansPageProps> = ({
  data,
  activeCurrency,
  setActiveCurrency,
  handleOrder,
}) => {
  const [activeCategory, setActiveCategory] = useState('ALL');

  const filteredPlans = activeCategory === 'ALL' 
    ? data.plans 
    : data.plans.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#07060b] text-slate-100 pt-32 pb-24 px-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div className="max-w-2xl">
              <span className="text-xs uppercase tracking-[0.25em] font-bold text-purple-400 mb-3 block flex items-center gap-1.5">
                <Zap size={14} className="text-purple-400" /> Global Hosting Catalog
              </span>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-4 leading-tight">
                High Performance <br />
                <span className="text-purple-400">Compute Nodes</span>
              </h1>
              <p className="text-slate-400 font-normal leading-relaxed text-sm md:text-base">
                All plans are instantly provisioned on Ryzen 9 5950X / EPYC silicon with PCIe 4.0 NVMe storage and sub-second DDoS mitigation.
              </p>
            </div>

            {/* Currency Switcher */}
            <div className="flex bg-[#120e20] border border-purple-900/40 p-1 rounded-lg">
              {(['USD', 'INR', 'EUR'] as const).map(c => (
                <button 
                  key={c}
                  onClick={() => setActiveCurrency(c)}
                  className={`px-5 py-2 rounded-md text-xs font-bold transition-all uppercase tracking-wider font-mono ${
                    activeCurrency === c 
                      ? 'bg-purple-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Categories Bar */}
        <div className="mb-12 sticky top-20 z-30 py-4 bg-[#07060b]/95 backdrop-blur-md border-y border-purple-900/40">
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setActiveCategory('ALL')}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border font-mono ${
                activeCategory === 'ALL' 
                  ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-900/40' 
                  : 'bg-[#120e20] text-slate-400 border-purple-900/40 hover:border-purple-500/40 hover:text-white'
              }`}
            >
              All Infrastructure ({data.plans.length})
            </button>
            {data.categories.map(cat => {
              const count = data.plans.filter(p => p.category === cat).length;
              return (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border font-mono ${
                    activeCategory === cat 
                      ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-900/40' 
                      : 'bg-[#120e20] text-slate-400 border-purple-900/40 hover:border-purple-500/40 hover:text-white'
                  }`}
                >
                  {cat.replace(/-/g, ' ')} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredPlans.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
              >
                <PlanCard 
                  plan={plan} 
                  currency={activeCurrency} 
                  onOrder={handleOrder}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Feature Teasers */}
        <div className="mt-24 p-8 md:p-12 bg-[#120e20] border border-purple-900/40 rounded-2xl">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <Zap className="text-purple-400" size={26} />
              <h3 className="text-base font-bold text-white">Instant 60s Provisioning</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Your cloud instance or game server node boots automatically within seconds of payment approval.</p>
            </div>
            <div className="space-y-3">
              <Shield className="text-purple-400" size={26} />
              <h3 className="text-base font-bold text-white">Corero Anti-DDoS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Multi-terabit inline protection filters complex volumetric and application layer attacks automatically.</p>
            </div>
            <div className="space-y-3">
              <Globe className="text-purple-400" size={26} />
              <h3 className="text-base font-bold text-white">10 Gbps Anycast Network</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Direct carrier BGP peering guarantees sub-millisecond routing latency across global edge points.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
