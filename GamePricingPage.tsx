import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Cpu, 
  HardDrive, 
  Shield, 
  Zap, 
  Server, 
  Globe, 
  Sparkles, 
  ArrowRight,
  ChevronDown,
  Clock,
  Sliders,
  MessageSquare,
  Lock,
  Star
} from 'lucide-react';
import { AppData, Plan } from '../types';
import { GAME_CATALOG } from '../data/games';

interface GamePricingPageProps {
  data: AppData;
  handleOrder: (plan: Plan) => void;
}

const TIER_NAMES = ['BRONZE / LITE', 'SILVER / STARTER', 'GOLD / PRO', 'DIAMOND / BEAST', 'NETHERITE / TITAN'];
const TIER_BADGES = ['ENTRY LEVEL', 'MOST POPULAR', 'RECOMMENDED', 'ENTERPRISE', 'EXPERT CHOICE'];

export const GamePricingPage: React.FC<GamePricingPageProps> = ({
  data,
  handleOrder,
}) => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();

  // Find game by multiple potential URL match patterns
  const game = GAME_CATALOG.find(g => {
    if (!gameId) return false;
    const cleanParam = gameId.toLowerCase();
    const cleanId = g.id.toLowerCase();
    return (
      cleanId === cleanParam ||
      cleanId.replace('game-', '') === cleanParam ||
      cleanId.replace('game-mc-', 'minecraft-') === cleanParam ||
      g.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanParam
    );
  });

  // Redirect to game-servers if game not found
  useEffect(() => {
    if (!game) {
      navigate('/game-servers');
    }
  }, [game, navigate]);

  if (!game) return null;

  // Selected config states
  const [selectedLocation, setSelectedLocation] = useState('India (Mumbai)');
  const [selectedCycle, setSelectedCycle] = useState<'monthly' | 'quarterly' | 'annual'>('monthly');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [includePremiumSupport, setIncludePremiumSupport] = useState(false);

  const locations = [
    { name: 'India (Mumbai)', flag: '🇮🇳', ping: '12ms', load: 'Optimized' },
    { name: 'Singapore (SG)', flag: '🇸🇬', ping: '25ms', load: 'Low Load' },
    { name: 'Germany (Frankfurt)', flag: '🇩🇪', ping: '35ms', load: 'High Perf' },
    { name: 'USA (Virginia)', flag: '🇺🇸', ping: '80ms', load: 'Optimized' },
  ];

  const getPriceForOption = (basePrice: number) => {
    let price = basePrice;
    if (selectedCycle === 'quarterly') price = price * 0.9; // 10% discount
    if (selectedCycle === 'annual') price = price * 0.8; // 20% discount
    
    // Support Addon
    if (includePremiumSupport) {
      price += 150;
    }
    return Math.round(price);
  };

  const handleDeployPlan = (ramOpt: typeof game.ramOptions[0]) => {
    const finalPrice = getPriceForOption(ramOpt.priceInr);
    const plan: Plan = {
      id: `${game.id}-${ramOpt.ram.replace(/\s+/g, '-').toLowerCase()}`,
      name: `${game.title} Server - ${ramOpt.ram}`,
      category: 'Game-Hosting',
      badge: game.badge || 'POPULAR',
      location: selectedLocation,
      node: 'Ryzen-Node-Game',
      desc: game.description,
      price: String(Math.round(finalPrice / 83)),
      price_inr: String(finalPrice),
      price_eur: String(Math.round(finalPrice / 90)),
      features: [
        `RAM Allocation: ${ramOpt.ram}`,
        `Slots Config: ${ramOpt.slots}`,
        `Processor: ${ramOpt.cpu}`,
        `Location: ${selectedLocation}`,
        `Billing Cycle: ${selectedCycle}`,
        includePremiumSupport ? 'Included: 24/7 VIP Discord Support' : 'Standard Discord Support'
      ],
    };
    handleOrder(plan);
  };

  // FAQs specific to game server hosting
  const gameFaqs = [
    {
      q: `How long does it take for my ${game.title} server to start?`,
      a: "Our system is entirely automated. Within 60 seconds of completing payment, your server will be fully provisioned, initialized, and accessible via the customized game panel. You will receive an instant confirmation details sheet."
    },
    {
      q: "Can I upgrade my RAM or player slots later?",
      a: "Absolutely. You can scale your hardware resources at any time directly through support. Your server files, modpacks, and worlds are automatically preserved during the upgrade without data loss."
    },
    {
      q: "Do you support custom mods, plugins, and modpacks?",
      a: "Yes! Our control panel provides full root file system access (via SFTP and file manager). You can install any mod, custom jar, script engine, or modpack you wish. There are no arbitrary limitations on files."
    },
    {
      q: "What DDoS Protection is active on game nodes?",
      a: "Every single node is fortified behind a 10Tbps Anycast network with game-specific inline scrubbing filters. We protect against UDP query flood exploits, port exhaustion, and server crashing attacks with zero added latency."
    }
  ];

  return (
    <div className="min-h-screen bg-[#050409] text-slate-100 pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-purple-900/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Navigation & Breadcrumbs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link 
            to="/game-servers" 
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-purple-400 transition-colors group font-mono uppercase"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Back to Game Servers
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#120e20] border border-purple-900/40 text-[10px] font-mono uppercase text-slate-400">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link to="/game-servers" className="hover:text-white transition-colors">Games</Link>
            <span>/</span>
            <span className="text-purple-400 font-bold">{game.title}</span>
          </div>
        </div>

        {/* Game Showcase Header Section */}
        <div className="bg-[#0c0916] border border-purple-900/30 rounded-3xl overflow-hidden shadow-2xl mb-12">
          <div className="relative h-64 sm:h-80 overflow-hidden">
            <img 
              src={game.image} 
              alt={game.title} 
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0916] via-[#0c0916]/50 to-black/30" />
            
            {game.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-purple-600 border border-purple-400/40 text-white font-mono text-[10px] font-bold tracking-wider uppercase">
                {game.badge}
              </span>
            )}

            <div className="absolute bottom-6 left-6 right-6">
              <span className="text-xs font-mono text-purple-400 uppercase font-bold tracking-widest block mb-1">
                {game.category} PLAN SELECTOR
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight font-sans leading-none mb-2">
                {game.title} SERVER PLANS
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm max-w-3xl font-light leading-relaxed">
                {game.description} Designed for high tick-rates, maximum player capability, and full mod compatibility. Select from our structured plans below configured on AMD Ryzen 9 5950X compute nodes.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Global Configuration Controls (Like VPS Location Selector) */}
        <div className="bg-[#0b0816] border border-purple-900/40 p-5 rounded-2xl mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Location Selector */}
          <div className="space-y-2 w-full md:w-auto">
            <label className="text-[10px] font-mono uppercase font-bold text-slate-400 block tracking-widest">
              1. Choose Datacenter Node
            </label>
            <div className="flex flex-wrap gap-2">
              {locations.map((loc) => {
                const isSelected = selectedLocation === loc.name;
                return (
                  <button
                    key={loc.name}
                    onClick={() => setSelectedLocation(loc.name)}
                    className={`px-4 py-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500 text-white font-bold shadow-md'
                        : 'bg-[#120e20] border-purple-900/30 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-sm">{loc.flag}</span>
                    <div>
                      <span className="text-xs block font-mono font-bold">{loc.name.split(' ')[0]}</span>
                      <span className="text-[8px] text-emerald-400 font-mono font-bold block leading-none mt-0.5">{loc.ping} latency</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Billing Cycle Selector */}
          <div className="space-y-2 w-full md:w-auto">
            <label className="text-[10px] font-mono uppercase font-bold text-slate-400 block tracking-widest">
              2. Select Billing Cycle
            </label>
            <div className="flex bg-[#120e20] p-1.5 rounded-xl border border-purple-900/30 gap-1.5">
              {[
                { id: 'monthly', label: 'Monthly', discount: 'Standard' },
                { id: 'quarterly', label: 'Quarterly', discount: '10% OFF' },
                { id: 'annual', label: 'Annual', discount: '20% OFF' },
              ].map((cycle) => {
                const isSelected = selectedCycle === cycle.id;
                return (
                  <button
                    key={cycle.id}
                    onClick={() => setSelectedCycle(cycle.id as any)}
                    className={`px-4 py-2 rounded-lg text-center transition-all ${
                      isSelected
                        ? 'bg-purple-600 text-white font-bold shadow-lg shadow-purple-600/25'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-xs block leading-none">{cycle.label}</span>
                    <span className={`text-[8px] font-mono font-bold mt-1 block leading-none ${isSelected ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {cycle.discount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Premium Addon VIP checkbox */}
          <div className="w-full md:w-auto self-end">
            <label className="flex items-center gap-3 p-3 bg-[#120e20]/60 border border-purple-900/20 rounded-xl cursor-pointer hover:border-purple-800/40 transition-all">
              <input 
                type="checkbox" 
                checked={includePremiumSupport}
                onChange={(e) => setIncludePremiumSupport(e.target.checked)}
                className="accent-purple-500 rounded cursor-pointer"
              />
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>VIP Support Add-on</span>
                  <span className="px-1.5 py-0.5 rounded bg-purple-600/40 text-purple-300 font-mono text-[8px] font-bold">+₹150/mo</span>
                </div>
                <p className="text-[9px] text-slate-400 font-light">Direct Discord VIP channel access</p>
              </div>
            </label>
          </div>

        </div>

        {/* Structured Plans Grid (Perfectly styled like VPS plans) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {game.ramOptions.map((opt, idx) => {
            const planName = TIER_NAMES[idx] || `TIER ${idx + 1}`;
            const planBadge = TIER_BADGES[idx] || 'PRO OPTION';
            const optionPrice = getPriceForOption(opt.priceInr);
            const isPopular = idx === 1; // Mark second tier (Starter) as popular by default

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`bg-[#0a0814] border ${
                  isPopular ? 'border-purple-500 shadow-2xl shadow-purple-950/40' : 'border-purple-900/30 hover:border-purple-500/50'
                } rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-mono text-[10px] font-bold tracking-wider uppercase border border-purple-400/40 shadow-lg">
                    {planBadge}
                  </div>
                )}

                <div>
                  {!isPopular && (
                    <span className="text-[9px] font-mono font-bold tracking-widest text-purple-400 uppercase block mb-1">
                      {planBadge}
                    </span>
                  )}
                  <h3 className="text-lg font-black text-white font-sans uppercase mb-1">
                    {planName}
                  </h3>
                  <div className="flex gap-2 mb-6">
                    <span className="px-2 py-0.5 rounded bg-purple-950/50 border border-purple-900/30 text-[9px] font-mono text-slate-300">
                      {opt.ram} RAM
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-950/50 border border-purple-900/30 text-[9px] font-mono text-slate-300">
                      {opt.slots}
                    </span>
                  </div>

                  {/* Price Display */}
                  <div className="bg-[#120e20] border border-purple-900/40 rounded-xl p-4 mb-6 text-center">
                    <div className="text-[9px] uppercase font-mono text-slate-400">Total Price ({selectedCycle})</div>
                    <div className="text-3xl font-black text-white font-mono mt-0.5">
                      ₹{optionPrice}
                      <span className="text-xs font-normal text-slate-400">/mo</span>
                    </div>
                  </div>

                  {/* Spec List */}
                  <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-2.5 text-xs text-slate-200">
                      <Cpu size={14} className="text-purple-400 shrink-0" />
                      <span>{opt.cpu} CPU Core</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-200">
                      <Zap size={14} className="text-purple-400 shrink-0" />
                      <span>{opt.ram} RAM Allocated</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-200">
                      <HardDrive size={14} className="text-purple-400 shrink-0" />
                      <span>SSD NVMe RAID 10 Storage</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-200">
                      <Globe size={14} className="text-purple-400 shrink-0" />
                      <span>{opt.slots} Included</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-200">
                      <Shield size={14} className="text-purple-400 shrink-0" />
                      <span>10Tbps Anycast DDoS Shield</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-200">
                      <Server size={14} className="text-purple-400 shrink-0" />
                      <span>Pterodactyl Node Access</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeployPlan(opt)}
                  className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
                    isPopular
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'
                      : 'bg-[#120e20] hover:bg-purple-600 border border-purple-900/40 text-slate-200 hover:text-white'
                  }`}
                >
                  <span>Select & Deploy</span>
                  <ArrowRight size={14} />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Enterprise Architecture Feature List (styled like VPS) */}
        <div className="bg-[#0b0816] border border-purple-900/30 rounded-2xl p-6 sm:p-10 mb-20">
          <div className="text-center mb-10">
            <span className="text-xs uppercase tracking-widest font-mono font-bold text-purple-400 block mb-2 flex items-center justify-center gap-1.5">
              <Star size={14} /> Performance Guarantee
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white uppercase font-sans">
              ENTERPRISE CORES & ISOLATION
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Every plan runs on unshared Ryzen compute nodes with unconstrained PCIe storage channels.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { title: 'Automated 60s Setup', desc: 'No manual configurations. Server boots instantly with your favorite script engine on checkout.' },
              { title: 'Full SFTP Root Access', desc: 'Manage your world states, plugin files, configuration keys, and binaries with full freedom.' },
              { title: '10Tbps DDoS Shield', desc: 'Game port optimized scrubbing filters prevent packet flooding, exploits, and server crashes.' }
            ].map((feat, idx) => (
              <div key={idx} className="p-5 bg-[#0a0814] border border-purple-900/20 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-purple-400">
                  <CheckCircle2 size={16} />
                  <h4 className="text-sm font-bold text-white">{feat.title}</h4>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-light">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Dedicated FAQ Accordian section for this specific game */}
        <div className="max-w-4xl mx-auto mb-20 bg-[#0c0916] border border-purple-900/30 rounded-3xl p-6 sm:p-10">
          <div className="text-center mb-10">
            <span className="text-xs font-mono uppercase font-bold text-purple-400 tracking-widest block mb-2">
              FAQ STATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-tight font-sans">
              QUESTIONS & ANSWERS
            </h2>
          </div>

          <div className="space-y-3">
            {gameFaqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div 
                  key={idx} 
                  className="border border-purple-900/30 rounded-xl overflow-hidden bg-[#120e20]/40 transition-all"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full py-4 px-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-white hover:text-purple-300 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown size={16} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-purple-400' : ''}`} />
                  </button>
                  
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-slate-400 leading-relaxed border-t border-purple-900/10 pt-3 font-light">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Other game categories bottom carousel slider */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-extrabold text-white uppercase font-sans tracking-tight">
                OTHER GAME SERVERS
              </h3>
              <p className="text-xs text-slate-400">Jump straight into high-performance hosting pricing for other popular titles.</p>
            </div>
            <Link to="/game-servers" className="text-xs text-purple-400 hover:underline font-mono uppercase font-bold flex items-center gap-1">
              View All Games <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {GAME_CATALOG.filter(g => g.id !== game.id).slice(0, 4).map((otherGame) => (
              <Link
                key={otherGame.id}
                to={`/game/${otherGame.id.replace('game-', '')}`}
                className="group bg-[#0a0814] border border-purple-900/30 hover:border-purple-500/50 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#0e0b1c]">
                  <img 
                    src={otherGame.image} 
                    alt={otherGame.title} 
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0814] to-transparent" />
                </div>
                <div className="p-3 bg-[#090712] flex-1 flex flex-col justify-between">
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-tight group-hover:text-purple-300 transition-colors line-clamp-1">
                    {otherGame.title}
                  </h4>
                  <div className="text-[10px] text-emerald-400 font-mono font-bold mt-1">
                    From ₹{otherGame.startingPriceInr}/mo
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
