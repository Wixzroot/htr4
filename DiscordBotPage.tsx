import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, 
  Terminal, 
  Zap, 
  ShieldCheck, 
  RefreshCw, 
  GitBranch, 
  Cpu, 
  Code2, 
  ArrowRight, 
  Star, 
  CheckCircle2, 
  Server,
  FolderTree,
  SlidersHorizontal
} from 'lucide-react';
import { AppData, Plan } from '../types';

interface DiscordBotPageProps {
  data?: AppData;
  activeCurrency?: 'USD' | 'INR' | 'EUR';
  setActiveCurrency?: (c: 'USD' | 'INR' | 'EUR') => void;
  handleOrder: (plan: Plan) => void;
}

interface BotPlanSpec {
  id: string;
  name: string;
  badge: string;
  ram: string;
  cpu: string;
  storage: string;
  priceInr: number;
  popular?: boolean;
  desc: string;
  recommendedFor: string;
}

const BOT_PLANS: BotPlanSpec[] = [
  {
    id: 'bot-starter',
    name: 'DISCORD BOT - STARTER',
    badge: 'BEGINNER',
    ram: '512 MB DDR4 RAM',
    cpu: '100% CPU Thread',
    storage: '5 GB NVMe SSD',
    priceInr: 99,
    desc: 'Perfect for small community bots, basic moderation bots, and lightweight slash commands.',
    recommendedFor: 'Up to 10 Discord servers'
  },
  {
    id: 'bot-pro',
    name: 'DISCORD BOT - PRO',
    badge: 'MOST POPULAR',
    ram: '2 GB DDR4 RAM',
    cpu: '200% CPU Thread',
    storage: '15 GB NVMe SSD',
    priceInr: 199,
    popular: true,
    desc: 'Ideal for music playback bots, level systems, economy bots, and active gaming communities.',
    recommendedFor: 'Up to 100 Discord servers'
  },
  {
    id: 'bot-enterprise',
    name: 'DISCORD BOT - ENTERPRISE',
    badge: 'HIGH CAPACITY',
    ram: '4 GB DDR4 RAM',
    cpu: '300% CPU Thread',
    storage: '30 GB NVMe SSD',
    priceInr: 399,
    desc: 'Built for verified bots, complex database integrations, image manipulation, and audio streaming.',
    recommendedFor: 'Up to 500 Discord servers'
  },
  {
    id: 'bot-cluster',
    name: 'DISCORD BOT - SHARD CLUSTER',
    badge: 'MEGA BOT',
    ram: '8 GB DDR4 RAM',
    cpu: '400% CPU Thread',
    storage: '60 GB NVMe SSD',
    priceInr: 799,
    desc: 'Designed for high-traffic multi-sharded bots handling thousands of simultaneous Discord webhooks.',
    recommendedFor: '1000+ Discord servers'
  }
];

const RUNTIMES = [
  { name: 'Node.js (v18 & v20)', icon: '🟢', desc: 'Discord.js, Eris, Klasa' },
  { name: 'Python (3.11 & 3.12)', icon: '🐍', desc: 'Pycord, Disnake, Discord.py' },
  { name: 'Java (JDK 17 & 21)', icon: '☕', desc: 'JDA, Discord4J' },
  { name: 'Go (Golang 1.22)', icon: '🐹', desc: 'Disgord, DiscordGo' },
  { name: 'Rust (Cargo)', icon: '🦀', desc: 'Serenity, Twilight' },
  { name: 'C# (.NET 8.0)', icon: '💜', desc: 'DSharpPlus, Discord.Net' },
];

export const DiscordBotPage: React.FC<DiscordBotPageProps> = ({
  handleOrder,
}) => {
  const [selectedRuntime, setSelectedRuntime] = useState('Node.js (v18 & v20)');

  const formatPrice = (priceInr: number) => {
    return `₹${priceInr}`;
  };

  const handlePlanOrder = (bot: BotPlanSpec) => {
    const plan: Plan = {
      id: bot.id,
      name: bot.name,
      category: 'Discord-Bot-Hosting',
      badge: bot.badge,
      location: 'India (Mumbai)',
      node: 'Ryzen-Bot-Node-01',
      desc: bot.desc,
      price: String(Math.round(bot.priceInr / 83)),
      price_inr: String(bot.priceInr),
      price_eur: String(Math.round(bot.priceInr / 90)),
      features: [
        bot.ram,
        bot.cpu,
        bot.storage,
        `Runtime: ${selectedRuntime}`,
        `Pterodactyl Panel & Web Console`,
        `Git Auto-Deploy Webhooks`,
        `24/7 Crash Auto-Restart Engine`,
        `Instant Setup in 30 Seconds`
      ]
    };
    handleOrder(plan);
  };

  return (
    <div className="min-h-screen bg-[#050409] text-slate-100 pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-purple-900/15 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Hero Header */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#120e20] border border-purple-900/40 text-[11px] font-mono uppercase text-slate-400 mb-6">
            <span>Home</span>
            <span>/</span>
            <span className="text-purple-400 font-bold">Discord Bot Hosting</span>
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white font-sans leading-none mb-4"
          >
            24/7 DISCORD BOT <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-sky-400">HOSTING</span>
          </motion.h1>

          <p className="text-slate-400 text-sm sm:text-base font-normal max-w-2xl mx-auto leading-relaxed mb-8">
            Run your Discord bots online 24/7/365 with zero downtime, instant crash auto-restart, live web console logs, and automated GitHub deployment webhooks.
          </p>

          {/* Indian Currency Badge */}
          <div className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c0916] border border-purple-900/40 rounded-2xl text-xs font-bold font-mono text-purple-300 shadow-xl">
            <span>🇮🇳</span>
            <span>INR (₹) Hosting</span>
          </div>
        </div>

        {/* Supported Programming Runtimes Pills */}
        <div className="bg-[#0b0816] border border-purple-900/40 rounded-2xl p-6 mb-16 shadow-2xl">
          <span className="text-xs uppercase font-mono font-bold text-purple-400 block mb-3 flex items-center gap-1.5">
            <Code2 size={14} /> Select Pre-Installed Runtime Environment
          </span>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {RUNTIMES.map((rt) => (
              <button
                key={rt.name}
                onClick={() => setSelectedRuntime(rt.name)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  selectedRuntime === rt.name
                    ? 'bg-purple-950/80 border-purple-500 shadow-md shadow-purple-950/50'
                    : 'bg-[#120e20] border-purple-900/30 hover:border-purple-500/40 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-lg mb-1">{rt.icon}</div>
                <div>
                  <div className="text-xs font-bold text-white font-mono">{rt.name.split(' ')[0]}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{rt.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bot Plans Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {BOT_PLANS.map((bot, idx) => (
            <motion.div
              key={bot.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`bg-[#0a0814] border ${
                bot.popular ? 'border-purple-500 shadow-2xl shadow-purple-950/50' : 'border-purple-900/30 hover:border-purple-500/50'
              } rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group`}
            >
              {bot.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-mono text-[10px] font-bold tracking-wider uppercase border border-purple-400/40 shadow-lg">
                  MOST POPULAR
                </div>
              )}

              <div>
                <span className="text-[10px] font-mono font-bold tracking-widest text-purple-400 uppercase block mb-1">
                  {bot.badge}
                </span>
                <h3 className="text-lg font-black text-white font-sans uppercase mb-2">
                  {bot.name}
                </h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  {bot.desc}
                </p>

                {/* Price Display */}
                <div className="bg-[#120e20] border border-purple-900/40 rounded-xl p-4 mb-6">
                  <div className="text-[10px] uppercase font-mono text-slate-400">Monthly Billing</div>
                  <div className="text-3xl font-black text-white font-mono mt-0.5">
                    {formatPrice(bot.priceInr)}
                    <span className="text-xs font-normal text-slate-400">/mo</span>
                  </div>
                </div>

                {/* Specs */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Zap size={15} className="text-purple-400 shrink-0" />
                    <span>{bot.ram}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Cpu size={15} className="text-purple-400 shrink-0" />
                    <span>{bot.cpu}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Server size={15} className="text-purple-400 shrink-0" />
                    <span>{bot.storage}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Bot size={15} className="text-purple-400 shrink-0" />
                    <span className="text-purple-300 font-bold">{bot.recommendedFor}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <GitBranch size={15} className="text-purple-400 shrink-0" />
                    <span>GitHub Push Auto-Deploy</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handlePlanOrder(bot)}
                className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
                  bot.popular
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'
                    : 'bg-[#120e20] hover:bg-purple-600 border border-purple-900/40 text-slate-200 hover:text-white'
                }`}
              >
                <span>Deploy Bot Hosting</span>
                <ArrowRight size={14} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Feature Highlights Grid */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight font-sans">
              BUILT FOR DISCORD <span className="text-purple-400">DEVELOPERS</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Everything you need to write, test, and host Discord bots with 99.99% uptime.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <GitBranch size={22} />
              </div>
              <h3 className="text-base font-bold text-white">GitHub Webhook Auto-Deploy</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect your GitHub repository. Every time you push code to `main`, your Discord bot automatically pulls, installs packages, and restarts.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <RefreshCw size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Instant Crash Auto-Restart</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                If your bot encounters an unhandled runtime error or API timeout, our watchdog supervisor instantly restarts it in less than 2 seconds.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Terminal size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Live Console & File Editor</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Real-time terminal output, package manager (`npm install`, `pip install`), environment variables vault (.env), and file editor right in your browser.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
