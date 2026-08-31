import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Server, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Globe, 
  HardDrive, 
  Terminal, 
  ArrowRight, 
  Star, 
  Lock, 
  Activity,
  Layers,
  Settings,
  CheckCircle2
} from 'lucide-react';
import { AppData, Plan } from '../types';

interface DedicatedServersPageProps {
  data?: AppData;
  activeCurrency?: 'USD' | 'INR' | 'EUR';
  setActiveCurrency?: (c: 'USD' | 'INR' | 'EUR') => void;
  handleOrder: (plan: Plan) => void;
}

interface DedicatedPlanSpec {
  id: string;
  name: string;
  badge: string;
  cpu: string;
  cores: string;
  ram: string;
  storage: string;
  bandwidth: string;
  ip: string;
  priceInr: number;
  popular?: boolean;
  desc: string;
}

const DEDICATED_PLANS: DedicatedPlanSpec[] = [
  {
    id: 'dedi-ryzen-5950x',
    name: 'RYZEN 9 5950X BARE METAL',
    badge: 'HIGH CLOCK SPEED',
    cpu: 'AMD Ryzen 9 5950X',
    cores: '16 Cores / 32 Threads @ 4.9GHz',
    ram: '64 GB DDR4 ECC RAM',
    storage: '2x 1 TB PCIe 4.0 NVMe SSD (Hardware RAID-1)',
    bandwidth: 'Unmetered 10Gbps Uplink',
    ip: '1 Dedicated IPv4 + /64 IPv6 Subnet',
    priceInr: 7999,
    desc: 'High-frequency bare metal server for heavy Minecraft networks, Rust hosts, and high-performance databases.'
  },
  {
    id: 'dedi-ryzen-7950x3d',
    name: 'RYZEN 9 7950X3D GAMING METAL',
    badge: 'MOST POPULAR',
    cpu: 'AMD Ryzen 9 7950X3D',
    cores: '16 Cores / 32 Threads @ 5.7GHz (128MB V-Cache)',
    ram: '128 GB DDR5 ECC RAM',
    storage: '2x 2 TB PCIe 4.0 Enterprise NVMe',
    bandwidth: 'Unmetered 10Gbps Uplink',
    ip: '5 Dedicated IPv4 + /64 IPv6 Subnet',
    priceInr: 12999,
    popular: true,
    desc: 'Ultimate 3D V-Cache gaming bare metal designed for maximum single-thread performance and zero frame drops.'
  },
  {
    id: 'dedi-epyc-7763',
    name: 'AMD EPYC 7763 CLOUD BEAST',
    badge: 'HEAVY VIRTUALIZATION',
    cpu: 'AMD EPYC 7763 Enterprise',
    cores: '64 Cores / 128 Threads @ 3.5GHz',
    ram: '256 GB DDR4 ECC RAM',
    storage: '4x 3.84 TB Enterprise NVMe (U.2 Gen4)',
    bandwidth: 'Unmetered 10Gbps Uplink',
    ip: '13 Dedicated IPv4 + /64 IPv6 Subnet',
    priceInr: 24999,
    desc: 'Built for hosting providers, Proxmox/VMware clusters, heavy Docker infrastructure, and enterprise SaaS platforms.'
  },
  {
    id: 'dedi-epyc-9654',
    name: 'AMD EPYC 9654 MEGA METAL',
    badge: 'ENTERPRISE FLAGSHIP',
    cpu: 'AMD EPYC 9654 Genoa',
    cores: '96 Cores / 192 Threads @ 3.7GHz',
    ram: '512 GB DDR5 ECC RAM',
    storage: '8x 3.84 TB Enterprise NVMe (RAID-10)',
    bandwidth: 'Unmetered 10Gbps Uplink',
    ip: '29 Dedicated IPv4 + /64 IPv6 Subnet',
    priceInr: 44999,
    desc: 'Maximum compute density bare metal node capable of running hundreds of virtual machines and massive databases.'
  }
];

const LOCATIONS = [
  { id: 'in', name: 'India (Mumbai)', flag: '🇮🇳', latency: '12ms' },
  { id: 'de', name: 'Germany (Frankfurt)', flag: '🇩🇪', latency: '110ms' },
  { id: 'us', name: 'USA (Ashburn)', flag: '🇺🇸', latency: '180ms' },
  { id: 'sg', name: 'Singapore', flag: '🇸🇬', latency: '45ms' },
];

export const DedicatedServersPage: React.FC<DedicatedServersPageProps> = ({
  handleOrder,
}) => {
  const [selectedLocation, setSelectedLocation] = useState('India (Mumbai)');

  const formatPrice = (priceInr: number) => {
    return `₹${priceInr}`;
  };

  const handlePlanOrder = (dedi: DedicatedPlanSpec) => {
    const plan: Plan = {
      id: dedi.id,
      name: dedi.name,
      category: 'Dedicated-Servers',
      badge: dedi.badge,
      location: selectedLocation,
      node: 'Bare-Metal-Rack-01',
      desc: dedi.desc,
      price: String(Math.round(dedi.priceInr / 83)),
      price_inr: String(dedi.priceInr),
      price_eur: String(Math.round(dedi.priceInr / 90)),
      features: [
        `Processor: ${dedi.cpu}`,
        `Cores: ${dedi.cores}`,
        `RAM: ${dedi.ram}`,
        `Storage: ${dedi.storage}`,
        `Uplink: ${dedi.bandwidth}`,
        `IP Range: ${dedi.ip}`,
        `Full Out-of-band IPMI / iDRAC HTML5 Access`,
        `Location: ${selectedLocation}`,
        `Custom OS & ISO Mounting Ready`
      ]
    };
    handleOrder(plan);
  };

  return (
    <div className="min-h-screen bg-[#050409] text-slate-100 pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-purple-900/15 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Hero Header */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#120e20] border border-purple-900/40 text-[11px] font-mono uppercase text-slate-400 mb-6">
            <span>Home</span>
            <span>/</span>
            <span className="text-purple-400 font-bold">Dedicated Servers</span>
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white font-sans leading-none mb-4"
          >
            BARE METAL <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-sky-400">DEDICATED SERVERS</span>
          </motion.h1>

          <p className="text-slate-400 text-sm sm:text-base font-normal max-w-2xl mx-auto leading-relaxed mb-8">
            100% dedicated unthrottled enterprise hardware. No virtualization overhead, full hardware IPMI remote control, enterprise NVMe RAID, and dedicated 10Gbps uplinks.
          </p>

          {/* Location & Currency Controls */}
          <div className="inline-flex flex-wrap items-center justify-center gap-4 bg-[#0c0916] border border-purple-900/40 p-2 rounded-2xl shadow-xl">
            {/* Indian Currency Badge */}
            <div className="px-3 py-1.5 bg-[#120e20] border border-purple-900/40 rounded-xl text-xs font-bold font-mono text-purple-300 flex items-center gap-1.5">
              <span>🇮🇳</span>
              <span>INR (₹)</span>
            </div>

            {/* Location Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              {LOCATIONS.map(loc => (
                <button
                  key={loc.id}
                  onClick={() => setSelectedLocation(loc.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium font-mono flex items-center gap-1.5 transition-all ${
                    selectedLocation === loc.name 
                      ? 'bg-purple-950/90 border border-purple-500 text-purple-300 shadow-md' 
                      : 'bg-[#120e20] border border-purple-900/30 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{loc.flag}</span>
                  <span>{loc.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dedicated Servers Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {DEDICATED_PLANS.map((dedi, idx) => (
            <motion.div
              key={dedi.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`bg-[#0a0814] border ${
                dedi.popular ? 'border-purple-500 shadow-2xl shadow-purple-950/50' : 'border-purple-900/30 hover:border-purple-500/50'
              } rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group`}
            >
              {dedi.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-mono text-[10px] font-bold tracking-wider uppercase border border-purple-400/40 shadow-lg">
                  MOST POPULAR
                </div>
              )}

              <div>
                <span className="text-[10px] font-mono font-bold tracking-widest text-purple-400 uppercase block mb-1">
                  {dedi.badge}
                </span>
                <h3 className="text-lg font-black text-white font-sans uppercase mb-2">
                  {dedi.name}
                </h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  {dedi.desc}
                </p>

                {/* Price Display */}
                <div className="bg-[#120e20] border border-purple-900/40 rounded-xl p-4 mb-6">
                  <div className="text-[10px] uppercase font-mono text-slate-400">Monthly Billing</div>
                  <div className="text-3xl font-black text-white font-mono mt-0.5">
                    {formatPrice(dedi.priceInr)}
                    <span className="text-xs font-normal text-slate-400">/mo</span>
                  </div>
                </div>

                {/* Hardware Specs */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Cpu size={15} className="text-purple-400 shrink-0" />
                    <span>{dedi.cores}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Zap size={15} className="text-purple-400 shrink-0" />
                    <span>{dedi.ram}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <HardDrive size={15} className="text-purple-400 shrink-0" />
                    <span>{dedi.storage}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Globe size={15} className="text-purple-400 shrink-0" />
                    <span>{dedi.bandwidth}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Terminal size={15} className="text-purple-400 shrink-0" />
                    <span>IPMI / iDRAC HTML5 Console</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handlePlanOrder(dedi)}
                className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
                  dedi.popular
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'
                    : 'bg-[#120e20] hover:bg-purple-600 border border-purple-900/40 text-slate-200 hover:text-white'
                }`}
              >
                <span>Deploy Bare Metal</span>
                <ArrowRight size={14} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Feature Grid: Enterprise Bare Metal Tech */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight font-sans">
              ENTERPRISE BARE METAL <span className="text-purple-400">BENEFITS</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Raw physical performance with enterprise remote management and dedicated network access.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Server size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Full IPMI / iDRAC Access</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Out-of-band hardware management console allows power cycling, BIOS setup, virtual media ISO mounting, and remote console control.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Globe size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Dedicated IPv4 / IPv6 Subnets</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Each bare metal server comes provisioned with clean static IPv4 addresses and dedicated /64 IPv6 subnets with full reverse DNS support.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <ShieldCheck size={22} />
              </div>
              <h3 className="text-base font-bold text-white">10Tbps Always-On DDoS Scrubbing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Enterprise hardware firewalls automatically absorb volumetric SYN floods and UDP amplification attacks without latency penalty.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
