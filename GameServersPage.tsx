import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Gamepad2, 
  Star, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Server, 
  HelpCircle, 
  SlidersHorizontal, 
  Monitor, 
  Tv, 
  Smartphone, 
  Layers, 
  Info, 
  ArrowRight,
  Download,
  Terminal,
  Clock,
  ChevronDown
} from 'lucide-react';
import { AppData, Plan } from '../types';
import { GameDeployModal, GameInfo } from '../components/GameDeployModal';
import { GAME_CATALOG } from '../data/games';


interface GameServersPageProps {
  data: AppData;
  activeCurrency?: 'USD' | 'INR' | 'EUR';
  setActiveCurrency?: (c: 'USD' | 'INR' | 'EUR') => void;
  handleOrder: (plan: Plan) => void;
}

export const GameServersPage: React.FC<GameServersPageProps> = ({
  data,
  handleOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'name'>('popular');
  const [deployGameModal, setDeployGameModal] = useState<GameInfo | null>(null);

  // Slot calculator interactive state
  const [calcPlayerCount, setCalcPlayerCount] = useState(25);
  const [calcModLevel, setCalcModLevel] = useState<'vanilla' | 'light' | 'heavy'>('light');

  const categories = ['All', 'Popular', 'Survival', 'Sandbox', 'RPG', 'Simulation'];
  const platforms = [
    { id: 'All', label: 'All Platforms', icon: Monitor },
    { id: 'PC', label: 'PC / Steam', icon: Monitor },
    { id: 'PlayStation', label: 'PlayStation', icon: Tv },
    { id: 'Xbox', label: 'Xbox', icon: Tv },
    { id: 'Crossplay', label: 'Crossplay', icon: Layers },
    { id: 'Mobile', label: 'Mobile', icon: Smartphone },
  ];

  // Filtering & Sorting
  const filteredGames = GAME_CATALOG.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          game.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || 
                            (selectedCategory === 'Popular' && game.badge === 'POPULAR') ||
                            game.category === selectedCategory;

    const matchesPlatform = selectedPlatform === 'All' || 
                            game.platforms.includes(selectedPlatform);

    return matchesSearch && matchesCategory && matchesPlatform;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.startingPriceInr - b.startingPriceInr;
    if (sortBy === 'price-high') return b.startingPriceInr - a.startingPriceInr;
    if (sortBy === 'name') return a.title.localeCompare(b.title);
    return 0; // default popular
  });

  const formatPrice = (priceInr: number) => {
    return `₹${priceInr}`;
  };

  // Calculate recommended specs
  const getRecommendedRAM = () => {
    let base = Math.ceil(calcPlayerCount / 10);
    if (calcModLevel === 'light') base += 2;
    if (calcModLevel === 'heavy') base += 6;
    return Math.max(2, base);
  };

  const handleModalOrder = (game: GameInfo, selectedConfig: { ram: string; location: string; cycle: string; price: number }) => {
    const dummyPlan: Plan = {
      id: game.id,
      name: `${game.title} Server (${selectedConfig.ram})`,
      category: 'Minecraft-Hosting',
      badge: game.badge || 'POPULAR',
      location: selectedConfig.location,
      node: 'Ryzen-Node-Game',
      desc: game.description,
      price: String(Math.round(selectedConfig.price / 83)),
      price_inr: String(selectedConfig.price),
      price_eur: String(Math.round(selectedConfig.price / 90)),
      features: [
        `RAM Allocation: ${selectedConfig.ram}`,
        `Instant Setup in 60s`,
        `Pterodactyl Panel v1.11`,
        `10Tbps DDoS Protection`,
        `Auto Daily Backups`,
        `Billing Cycle: ${selectedConfig.cycle}`
      ],
    };
    
    setDeployGameModal(null);
    handleOrder(dummyPlan);
  };

  return (
    <div className="min-h-screen bg-[#050409] text-slate-100 pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-purple-900/15 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Breadcrumbs & Hero Title */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          
          {/* Breadcrumb */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#120e20] border border-purple-900/40 text-[11px] font-mono uppercase text-slate-400 mb-6">
            <span>Home</span>
            <span>/</span>
            <span className="text-purple-400 font-bold">Game Server Hosting</span>
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white font-sans leading-none mb-4"
          >
            GAME SERVER <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-sky-400">HOSTING</span>
          </motion.h1>

          <p className="text-slate-400 text-sm sm:text-base font-normal max-w-2xl mx-auto leading-relaxed mb-6">
            Rent high-performance game servers where you and your friends can play privately with low latency, custom Pterodactyl controls, and 100% NVMe speed. Choose from 25+ game titles worldwide.
          </p>

          {/* Trustpilot Rating Bar */}
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#0c0916] border border-purple-900/40 rounded-full text-xs font-medium text-slate-300">
            <div className="flex items-center gap-1 text-emerald-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} className="fill-current" />
              ))}
            </div>
            <span>based on <strong className="text-white">25,000+ reviews</strong></span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <Star size={12} className="fill-current" /> Trustpilot
            </span>
          </div>
        </div>

        {/* Control Toolbar: Search + Category Pills + Platform Filter + Sort */}
        <div className="bg-[#0b0816] border border-purple-900/40 rounded-2xl p-4 sm:p-5 mb-10 shadow-2xl space-y-4">
          
          {/* Row 1: Search & Category Pills */}
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search game server..."
                className="w-full bg-[#120e20] border border-purple-900/40 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:border-purple-500 outline-none transition-all placeholder:text-slate-500"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-[#120e20] text-slate-400 hover:text-slate-200 border border-purple-900/30'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
              <span className="text-[11px] text-slate-400 font-mono uppercase">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-[#120e20] border border-purple-900/40 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-purple-500 font-mono"
              >
                <option value="popular">Most Popular</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Game Title A-Z</option>
              </select>
            </div>

          </div>

          {/* Row 2: Platform Filter Chips */}
          <div className="pt-3 border-t border-purple-900/30 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[11px] font-mono uppercase text-slate-400 mr-2 flex items-center gap-1">
              <SlidersHorizontal size={13} className="text-purple-400" /> Platform:
            </span>

            {platforms.map((p) => {
              const IconComponent = p.icon;
              const isSelected = selectedPlatform === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                    isSelected
                      ? 'bg-purple-950/80 border border-purple-500 text-purple-300'
                      : 'bg-[#120e20]/60 border border-purple-900/20 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <IconComponent size={12} />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>

        </div>

        {/* Game Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-20">
          <AnimatePresence mode="popLayout">
            {filteredGames.length > 0 ? (
              filteredGames.map((game, idx) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25, delay: idx * 0.03 }}
                  className="group bg-[#0a0814] border border-purple-900/30 hover:border-purple-500/50 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col hover:shadow-2xl hover:shadow-purple-950/40 hover:-translate-y-1 relative"
                >
                  {/* Poster Image Container */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#0e0b1c]">
                    <img
                      src={game.image}
                      alt={game.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0814] via-[#0a0814]/40 to-transparent" />

                    {/* Top Badge */}
                    {game.badge && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-purple-600/90 text-white font-mono font-bold text-[10px] tracking-wider uppercase border border-purple-400/40 shadow-lg">
                        {game.badge}
                      </div>
                    )}

                    {/* Quick Specs / Info trigger */}
                    <button 
                      onClick={() => setDeployGameModal(game)}
                      className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 hover:bg-purple-600 text-slate-300 hover:text-white transition-colors"
                      title="View Specs"
                    >
                      <Info size={14} />
                    </button>

                    {/* Content Layer over Image */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-lg font-black text-white uppercase tracking-tight font-sans drop-shadow-md">
                        {game.title}
                      </h3>

                      {/* Starting Price Tag */}
                      <div className="text-xs text-slate-300 font-mono mt-0.5">
                        Starting at <strong className="text-emerald-400 text-sm font-bold">{formatPrice(game.startingPriceInr)}</strong>/mo
                      </div>

                      {/* Supported Platform Badges */}
                      <div className="flex items-center gap-1.5 mt-2 opacity-90">
                        {game.platforms.map((plat) => (
                          <span key={plat} className="px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-[9px] font-mono text-slate-300">
                            {plat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="p-3 bg-[#090712] border-t border-purple-900/30 mt-auto">
                    <Link
                      to={`/game/${game.id.replace('game-', '')}`}
                      className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-center text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-purple-950/40"
                    >
                      <span>Configure & Deploy</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-16 text-center bg-[#0a0814] border border-purple-900/30 rounded-2xl">
                <Gamepad2 size={36} className="mx-auto text-purple-400 mb-3 opacity-50" />
                <h3 className="text-base font-bold text-white mb-1">No Game Servers Found</h3>
                <p className="text-xs text-slate-400">Try adjusting your search terms or filter selection.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Interactive Server Slot & Spec Estimator */}
        <div className="bg-[#0b0816] border border-purple-900/40 rounded-2xl p-6 sm:p-10 mb-20 relative overflow-hidden">
          <div className="max-w-3xl">
            <span className="text-xs uppercase tracking-widest font-mono font-bold text-purple-400 block mb-2 flex items-center gap-1.5">
              <Zap size={14} /> Server Capacity Estimator
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase font-sans mb-3">
              Not sure which plan you need?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mb-8 leading-relaxed">
              Use our interactive estimator to calculate the exact RAM and CPU core recommendation for your community's active player count.
            </p>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              
              {/* Left Controls (7 cols) */}
              <div className="md:col-span-7 space-y-6">
                
                {/* Player Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs font-mono mb-2">
                    <span className="text-slate-300">Active Simultaneous Players:</span>
                    <span className="text-purple-400 font-bold text-sm">{calcPlayerCount} Players</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="150"
                    step="5"
                    value={calcPlayerCount}
                    onChange={(e) => setCalcPlayerCount(Number(e.target.value))}
                    className="w-full accent-purple-500 bg-[#120e20] h-2 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                    <span>5 (Small Co-op)</span>
                    <span>50 (Medium Community)</span>
                    <span>150+ (Mega Network)</span>
                  </div>
                </div>

                {/* Mod Level Toggle */}
                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-2">Modding / Plugin Complexity:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'vanilla', label: 'Vanilla / Pure' },
                      { id: 'light', label: 'Light Plugins' },
                      { id: 'heavy', label: 'Heavy Modpacks' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setCalcModLevel(m.id as any)}
                        className={`py-2 px-3 rounded-lg text-xs font-mono text-center transition-all ${
                          calcModLevel === m.id
                            ? 'bg-purple-600 text-white font-bold'
                            : 'bg-[#120e20] text-slate-400 hover:text-white border border-purple-900/30'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Output Box (5 cols) */}
              <div className="md:col-span-5 bg-[#120e20] border border-purple-500/40 rounded-xl p-5 text-center">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-1">
                  Recommended Spec
                </span>
                <div className="text-3xl font-black text-white font-mono mb-1">
                  {getRecommendedRAM()} GB RAM
                </div>
                <div className="text-xs text-purple-300 font-medium mb-4">
                  Powered by AMD Ryzen 9 5950X
                </div>

                <div className="text-xs text-slate-400 border-t border-purple-900/40 pt-3">
                  Estimated cost: <strong className="text-emerald-400 text-sm">{formatPrice(getRecommendedRAM() * 75)}</strong>/mo
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Feature Grid: Why Choose HectorHosting Game Servers? */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight font-sans">
              ENTERPRISE GAME <span className="text-purple-400">INFRASTRUCTURE</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Unthrottled hardware designed for zero tick-drop and 100% stable FPS.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            
            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Download size={22} />
              </div>
              <h3 className="text-base font-bold text-white">1-Click Modpack Installer</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Seamlessly install CurseForge, Modrinth, FTB, Paper, Spigot, Forge, and Fabric modpacks directly from your control panel in 1 click.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Terminal size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Pterodactyl v1.11 Panel</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Full SFTP access, automated scheduled backups, unthrottled MySQL databases, and instant sub-user permission management.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <ShieldCheck size={22} />
              </div>
              <h3 className="text-base font-bold text-white">10Tbps DDoS Mitigation</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Always-on inline scrubbing protects your server against heavy UDP floods, SYN reflection, and specialized game-layer exploits.
              </p>
            </div>

          </div>
        </div>

      </div>

      {/* Deployment Modal */}
      <GameDeployModal
        game={deployGameModal}
        onClose={() => setDeployGameModal(null)}
        onOrderGame={handleModalOrder}
      />
    </div>
  );
};
