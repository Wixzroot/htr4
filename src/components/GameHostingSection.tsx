import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2 } from 'lucide-react';
import minecraftCover from '../assets/images/minecraft_game_cover_1788180858749.jpg';
import hytaleCover from '../assets/images/hytale_game_cover_1788180878834.jpg';
import palworldCover from '../assets/images/palworld_game_cover_1788180895611.jpg';

interface GameHostingSectionProps {
  activeCurrency?: 'USD' | 'INR' | 'EUR';
}

export const GameHostingSection: React.FC<GameHostingSectionProps> = ({ activeCurrency = 'INR' }) => {
  const getPrice = (inrVal: number) => {
    if (activeCurrency === 'USD') return `$${(inrVal / 83).toFixed(2)}`;
    if (activeCurrency === 'EUR') return `€${(inrVal / 90).toFixed(2)}`;
    return `₹${inrVal}`;
  };

  const gameList = [
    {
      id: 'minecraft',
      title: 'Minecraft Hosting',
      image: minecraftCover,
      price: 149,
      status: 'Available',
      description: 'Premium Minecraft hosting with instant setup and modpack support.',
      link: '/plans'
    },
    {
      id: 'hytale',
      title: 'Hytale Hosting',
      image: hytaleCover,
      price: 499,
      status: 'Available',
      description: 'Low latency Hytale hosting with powerful hardware options and automated backups.',
      link: '/plans'
    },
    {
      id: 'palworld',
      title: 'Palworld Hosting',
      image: palworldCover,
      price: 389,
      status: 'Available',
      description: 'High-performance Palworld servers with Ryzen 9 processors and DDoS defense.',
      link: '/plans'
    }
  ];

  return (
    <section className="py-24 bg-[#07060b] text-slate-100 relative overflow-hidden border-t border-purple-900/30">
      {/* Background Subtle Arc/Glow */}
      <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="50%" cy="50%" rx="40%" ry="30%" fill="none" stroke="#9333ea" strokeWidth="1" strokeDasharray="8 8" />
        </svg>
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#120e20] border border-purple-900/40 text-[11px] font-mono tracking-widest uppercase text-slate-300 mb-4"
          >
            <Gamepad2 size={13} className="text-purple-400" />
            <span>GAME HOSTING</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white uppercase font-sans leading-tight"
          >
            HOSTING FOR GAMES <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-purple-400 to-indigo-300">
              THAT RUNS SMOOTHLY
            </span>
          </motion.h2>
        </div>

        {/* Game Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {gameList.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-[#0c0916] border border-purple-900/40 rounded-xl overflow-hidden hover:border-purple-500/50 transition-all group flex flex-col justify-between"
            >
              <div>
                {/* Game Banner Image */}
                <div className="relative h-44 overflow-hidden">
                  <img 
                    src={game.image} 
                    alt={game.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0916] via-transparent to-black/30" />
                </div>

                {/* Card Info */}
                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] mb-2 font-mono">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {game.status}
                    </span>
                    <span className="text-slate-400">
                      Starting at <strong className="text-sky-400 font-bold">{getPrice(game.price)}</strong>
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                    {game.title}
                  </h3>

                  <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                    {game.description}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                <Link
                  to={game.link}
                  className="w-full py-2.5 px-4 bg-[#140f24] hover:bg-purple-600/30 border border-purple-900/50 hover:border-purple-500/50 text-slate-200 hover:text-white font-bold rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all group-hover:shadow-lg group-hover:shadow-purple-950/50"
                >
                  <span>Get Started</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
