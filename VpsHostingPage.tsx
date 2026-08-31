import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Globe, 
  Terminal, 
  HardDrive, 
  Server, 
  Star, 
  ArrowRight, 
  CheckCircle2, 
  Settings2, 
  Layers,
  Lock,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { AppData, Plan } from '../types';

interface VpsHostingPageProps {
  data: AppData;
  activeCurrency?: 'USD' | 'INR' | 'EUR';
  setActiveCurrency?: (c: 'USD' | 'INR' | 'EUR') => void;
  handleOrder: (plan: Plan) => void;
}

interface VpsPlanSpec {
  id: string;
  name: string;
  badge: string;
  vcpu: string;
  ram: string;
  storage: string;
  bandwidth: string;
  priceInr: number;
  popular?: boolean;
  desc: string;
}

const VPS_PLANS: VpsPlanSpec[] = [
  {
    id: 'vps-kvm-1',
    name: 'KVM VPS - LITE',
    badge: 'ENTRY LEVEL',
    vcpu: '1 vCPU Core (Ryzen 9)',
    ram: '2 GB DDR4 ECC',
    storage: '30 GB NVMe Gen4',
    bandwidth: '2 TB @ 10Gbps',
    priceInr: 299,
    desc: 'Ideal for lightweight websites, VPN nodes, microservices, and small test environments.'
  },
  {
    id: 'vps-kvm-2',
    name: 'KVM VPS - STARTER',
    badge: 'MOST POPULAR',
    vcpu: '2 vCPU Cores (Ryzen 9)',
    ram: '4 GB DDR4 ECC',
    storage: '60 GB NVMe Gen4',
    bandwidth: '4 TB @ 10Gbps',
    priceInr: 549,
    popular: true,
    desc: 'Perfect for medium traffic web apps, database nodes, API backends, and dev teams.'
  },
  {
    id: 'vps-kvm-3',
    name: 'KVM VPS - PRO',
    badge: 'HIGH PERFORMANCE',
    vcpu: '4 vCPU Cores (Ryzen 9)',
    ram: '8 GB DDR4 ECC',
    storage: '120 GB NVMe Gen4',
    bandwidth: '8 TB @ 10Gbps',
    priceInr: 999,
    desc: 'Designed for production applications, e-commerce stores, docker clusters, and VPN servers.'
  },
  {
    id: 'vps-kvm-4',
    name: 'KVM VPS - BEAST',
    badge: 'ENTERPRISE',
    vcpu: '8 vCPU Cores (Ryzen 9)',
    ram: '16 GB DDR4 ECC',
    storage: '240 GB NVMe Gen4',
    bandwidth: 'Unmetered 10Gbps',
    priceInr: 1899,
    desc: 'Heavy enterprise workloads, high-concurrency databases, and resource-intensive computations.'
  }
];

const SUPPORTED_OS = [
  { name: 'Ubuntu 22.04 LTS', icon: '🐧', type: 'Linux' },
  { name: 'Debian 12 Bookworm', icon: '🌀', type: 'Linux' },
  { name: 'AlmaLinux 9', icon: '🌐', type: 'Linux' },
  { name: 'CentOS Stream 9', icon: '⚙️', type: 'Linux' },
  { name: 'Windows Server 2022', icon: '🪟', type: 'Windows' },
  { name: 'Docker Engine 1-Click', icon: '🐳', type: 'App' },
  { name: 'cPanel / WHM', icon: '🚀', type: 'Panel' },
  { name: 'CyberPanel / LiteSpeed', icon: '⚡', type: 'Panel' },
];

const LOCATIONS = [
  { id: 'in', name: 'India (Mumbai)', flag: '🇮🇳', ping: '12ms' },
  { id: 'de', name: 'Germany (Frankfurt)', flag: '🇩🇪', ping: '110ms' },
  { id: 'us', name: 'USA (Ashburn)', flag: '🇺🇸', ping: '180ms' },
  { id: 'sg', name: 'Singapore', flag: '🇸🇬', ping: '45ms' },
];

export const VpsHostingPage: React.FC<VpsHostingPageProps> = ({
  activeCurrency,
  setActiveCurrency,
  handleOrder,
}) => {
  const [selectedOS, setSelectedOS] = useState('Ubuntu 22.04 LTS');
  const [selectedLocation, setSelectedLocation] = useState('India (Mumbai)');
  const [customVcpu, setCustomVcpu] = useState(2);
  const [customRam, setCustomRam] = useState(4);
  const [customStorage, setCustomStorage] = useState(60);

  const formatPrice = (priceInr: number) => {
    return `₹${priceInr}`;
  };

  const calculateCustomPrice = () => {
    const vcpuCost = customVcpu * 150;
    const ramCost = customRam * 80;
    const storageCost = customStorage * 3;
    return vcpuCost + ramCost + storageCost;
  };

  const handleCustomOrder = () => {
    const calculatedPriceInr = calculateCustomPrice();
    const plan: Plan = {
      id: `custom-vps-${Date.now()}`,
      name: `Custom KVM VPS (${customVcpu} vCPU, ${customRam}GB RAM)`,
      category: 'VPS-Hosting',
      badge: 'CUSTOM SPEC',
      location: selectedLocation,
      node: 'Ryzen-KVM-Node-01',
      desc: `Custom VPS configured with ${selectedOS} operating system.`,
      price: String(Math.round(calculatedPriceInr / 83)),
      price_inr: String(calculatedPriceInr),
      price_eur: String(Math.round(calculatedPriceInr / 90)),
      features: [
        `${customVcpu} vCPU Cores (AMD Ryzen 9 5950X)`,
        `${customRam} GB DDR4 ECC RAM`,
        `${customStorage} GB PCIe 4.0 NVMe SSD`,
        `OS: ${selectedOS}`,
        `Full Root Access & SolusVM Panel`,
        `10Gbps DDoS Protected Uplink`,
        `Location: ${selectedLocation}`
      ]
    };
    handleOrder(plan);
  };

  const handlePlanOrder = (vps: VpsPlanSpec) => {
    const plan: Plan = {
      id: vps.id,
      name: vps.name,
      category: 'VPS-Hosting',
      badge: vps.badge,
      location: selectedLocation,
      node: 'Ryzen-KVM-Node-01',
      desc: vps.desc,
      price: String(Math.round(vps.priceInr / 83)),
      price_inr: String(vps.priceInr),
      price_eur: String(Math.round(vps.priceInr / 90)),
      features: [
        vps.vcpu,
        vps.ram,
        vps.storage,
        vps.bandwidth,
        `Selected OS: ${selectedOS}`,
        `Full Root Access / HTML5 VNC Console`,
        `Location: ${selectedLocation}`,
        `10Tbps DDoS Mitigation included`
      ]
    };
    handleOrder(plan);
  };

  return (
    <div className="min-h-screen bg-[#050409] text-slate-100 pt-28 pb-24 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-purple-900/15 blur-[140px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header & Hero */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#120e20] border border-purple-900/40 text-[11px] font-mono uppercase text-slate-400 mb-6">
            <span>Home</span>
            <span>/</span>
            <span className="text-purple-400 font-bold">KVM VPS Hosting</span>
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white font-sans leading-none mb-4"
          >
            ULTRA FAST <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-sky-400">KVM VPS HOSTING</span>
          </motion.h1>

          <p className="text-slate-400 text-sm sm:text-base font-normal max-w-2xl mx-auto leading-relaxed mb-8">
            Deploy full-root access KVM virtual private servers powered by AMD Ryzen 9 5950X CPUs, PCIe 4.0 NVMe storage, and dedicated 10Gbps unthrottled uplinks in under 60 seconds.
          </p>

          {/* Top Control Bar: Datacenter & Currency Badge */}
          <div className="inline-flex flex-wrap items-center justify-center gap-4 bg-[#0c0916] border border-purple-900/40 p-2 rounded-2xl shadow-xl">
            {/* Indian Currency Badge */}
            <div className="px-3 py-1.5 bg-[#120e20] border border-purple-900/40 rounded-xl text-xs font-bold font-mono text-purple-300 flex items-center gap-1.5">
              <span>🇮🇳</span>
              <span>INR (₹)</span>
            </div>

            {/* Location selector pills */}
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

        {/* VPS Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {VPS_PLANS.map((vps, idx) => (
            <motion.div
              key={vps.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`bg-[#0a0814] border ${
                vps.popular ? 'border-purple-500 shadow-2xl shadow-purple-950/50' : 'border-purple-900/30 hover:border-purple-500/50'
              } rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group`}
            >
              {vps.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-mono text-[10px] font-bold tracking-wider uppercase border border-purple-400/40 shadow-lg">
                  MOST POPULAR
                </div>
              )}

              <div>
                <span className="text-[10px] font-mono font-bold tracking-widest text-purple-400 uppercase block mb-1">
                  {vps.badge}
                </span>
                <h3 className="text-xl font-black text-white font-sans uppercase mb-2">
                  {vps.name}
                </h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  {vps.desc}
                </p>

                {/* Price Display */}
                <div className="bg-[#120e20] border border-purple-900/40 rounded-xl p-4 mb-6">
                  <div className="text-[10px] uppercase font-mono text-slate-400">Monthly Billing</div>
                  <div className="text-3xl font-black text-white font-mono mt-0.5">
                    {formatPrice(vps.priceInr)}
                    <span className="text-xs font-normal text-slate-400">/mo</span>
                  </div>
                </div>

                {/* Spec List */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Cpu size={15} className="text-purple-400 shrink-0" />
                    <span>{vps.vcpu}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Zap size={15} className="text-purple-400 shrink-0" />
                    <span>{vps.ram}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <HardDrive size={15} className="text-purple-400 shrink-0" />
                    <span>{vps.storage}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Globe size={15} className="text-purple-400 shrink-0" />
                    <span>{vps.bandwidth}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <Terminal size={15} className="text-purple-400 shrink-0" />
                    <span>Full Root Access & SolusVM</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handlePlanOrder(vps)}
                className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
                  vps.popular
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white'
                    : 'bg-[#120e20] hover:bg-purple-600 border border-purple-900/40 text-slate-200 hover:text-white'
                }`}
              >
                <span>Deploy Server Now</span>
                <ArrowRight size={14} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Custom VPS Builder Widget */}
        <div className="bg-[#0b0816] border border-purple-900/40 rounded-2xl p-6 sm:p-10 mb-20 relative overflow-hidden">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <span className="text-xs uppercase tracking-widest font-mono font-bold text-purple-400 block mb-2 flex items-center justify-center gap-1.5">
                <Sliders size={14} /> Custom Resource Configurator
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white uppercase font-sans">
                BUILD YOUR CUSTOM VPS
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2">
                Need exact specs? Customize vCPU cores, RAM, and NVMe disk space to fit your exact budget.
              </p>
            </div>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              
              {/* Sliders (7 cols) */}
              <div className="md:col-span-7 space-y-6">
                
                {/* vCPU Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs font-mono mb-2">
                    <span className="text-slate-300">vCPU Cores (AMD Ryzen 9):</span>
                    <span className="text-purple-400 font-bold text-sm">{customVcpu} Cores</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="16"
                    step="1"
                    value={customVcpu}
                    onChange={(e) => setCustomVcpu(Number(e.target.value))}
                    className="w-full accent-purple-500 bg-[#120e20] h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* RAM Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs font-mono mb-2">
                    <span className="text-slate-300">RAM Allocation:</span>
                    <span className="text-purple-400 font-bold text-sm">{customRam} GB DDR4</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="64"
                    step="2"
                    value={customRam}
                    onChange={(e) => setCustomRam(Number(e.target.value))}
                    className="w-full accent-purple-500 bg-[#120e20] h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Storage Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs font-mono mb-2">
                    <span className="text-slate-300">NVMe SSD Storage:</span>
                    <span className="text-purple-400 font-bold text-sm">{customStorage} GB NVMe</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="500"
                    step="10"
                    value={customStorage}
                    onChange={(e) => setCustomStorage(Number(e.target.value))}
                    className="w-full accent-purple-500 bg-[#120e20] h-2 rounded-lg cursor-pointer"
                  />
                </div>

                {/* OS Selector Buttons */}
                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-2">Select Pre-installed OS / App:</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SUPPORTED_OS.map((os) => (
                      <button
                        key={os.name}
                        onClick={() => setSelectedOS(os.name)}
                        className={`py-2 px-2.5 rounded-lg text-[11px] font-mono text-left truncate transition-all flex items-center gap-1.5 ${
                          selectedOS === os.name
                            ? 'bg-purple-600 text-white font-bold'
                            : 'bg-[#120e20] text-slate-400 hover:text-white border border-purple-900/30'
                        }`}
                      >
                        <span>{os.icon}</span>
                        <span className="truncate">{os.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Price Calculation Card (5 cols) */}
              <div className="md:col-span-5 bg-[#120e20] border border-purple-500/40 rounded-2xl p-6 text-center space-y-4">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block">
                  Custom Calculated Total
                </span>
                <div className="text-4xl font-black text-white font-mono">
                  {formatPrice(calculateCustomPrice())}
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
                
                <div className="text-xs text-purple-300 font-medium bg-purple-950/50 p-3 rounded-xl border border-purple-800/40 text-left space-y-1.5 font-mono">
                  <div className="flex justify-between"><span>Processor:</span> <strong>{customVcpu} Cores</strong></div>
                  <div className="flex justify-between"><span>Memory:</span> <strong>{customRam} GB ECC</strong></div>
                  <div className="flex justify-between"><span>Storage:</span> <strong>{customStorage} GB NVMe</strong></div>
                  <div className="flex justify-between"><span>Datacenter:</span> <strong>{selectedLocation}</strong></div>
                </div>

                <button
                  onClick={handleCustomOrder}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <span>Order Custom VPS</span>
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Feature Grid: Enterprise KVM Architecture */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight font-sans">
              ENTERPRISE VPS <span className="text-purple-400">FEATURES</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Full virtualization with zero resource contention and enterprise management features.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Lock size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Full KVM Isolation</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Kernel-based Virtual Machine ensures dedicated CPU cores, RAM, and NVMe IOPS. No overselling or noisy neighbors.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <Terminal size={22} />
              </div>
              <h3 className="text-base font-bold text-white">SolusVM & HTML5 VNC</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Full root access, 1-click OS reinstalls, ISO mounting, boot controls, and browser-based remote VNC console.
              </p>
            </div>

            <div className="p-6 bg-[#0a0814] border border-purple-900/30 rounded-2xl space-y-3">
              <div className="p-3 rounded-xl bg-[#140f24] text-purple-400 w-fit border border-purple-800/40">
                <ShieldCheck size={22} />
              </div>
              <h3 className="text-base font-bold text-white">Inline DDoS Scrubbing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Real-time automated traffic cleaning shields your VPS from volumetric TCP/UDP floods and layer 7 attacks.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
