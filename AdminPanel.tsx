import React, { useState, useEffect } from 'react';
import { 
  X, Save, Layout, Settings as SettingsIcon, Package, Users, MessageSquare, 
  Shield, Palette, Type, LogOut, ChevronRight, Plus, Trash2, ShieldAlert, Lock, Chrome,
  FileText, List as ListIcon, Database, Check, UserPlus, Fingerprint, Globe, Cpu,
  RefreshCw, Layers, Link as LinkIcon, Search, Megaphone, AlertTriangle, Mail, QrCode, PhoneCall
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppData, Plan, Testimonial } from '../types';
import { COLORS, FONTS, DEFAULT_DATA } from '../constants';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import { User as FirebaseUser } from 'firebase/auth';

interface AdminPanelProps {
  data: AppData;
  setData: (data: AppData) => void;
  onClose: () => void;
  user: FirebaseUser | null;
  isAdmin: boolean;
}

type Tab = 
  | 'dashboard' 
  | 'settings' 
  | 'plans' 
  | 'categories' 
  | 'locations' 
  | 'nodes' 
  | 'appearance' 
  | 'testimonials' 
  | 'feedback' 
  | 'policies' 
  | 'about' 
  | 'admins';

export const AdminPanel: React.FC<AdminPanelProps> = ({ data, setData, onClose, user, isAdmin }) => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [localData, setLocalData] = useState<AppData>(data);
  const [admins, setAdmins] = useState<{ uid: string, email: string }[]>([]);
  const [newAdmin, setNewAdmin] = useState({ uid: '', email: '' });
  const [pendingDeletes, setPendingDeletes] = useState<{ plans: string[], testimonials: string[], admins: string[] }>({
    plans: [],
    testimonials: [],
    admins: []
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // Plan search / filter
  const [planSearch, setPlanSearch] = useState('');
  const [planCategoryFilter, setPlanCategoryFilter] = useState('ALL');

  useEffect(() => {
    if (isAdmin) {
      loadAdmins();
    }
  }, [isAdmin]);

  const loadAdmins = async () => {
    const list = await dataService.getAdmins();
    setAdmins(list);
  };

  // Sync state & pending deletes to Firestore
  const save = async () => {
    setIsSaving(true);
    try {
      // 1. Process Pending Deletes
      for (const id of pendingDeletes.plans) {
        await dataService.deletePlan(id);
      }
      for (const id of pendingDeletes.testimonials) {
        await dataService.deleteTestimonial(id);
      }
      for (const uid of pendingDeletes.admins) {
        await dataService.deleteAdmin(uid);
      }

      // 2. Sync Settings
      await dataService.updateSettings({
        settings: localData.settings,
        privacy: localData.privacy,
        refund: localData.refund,
        tos: localData.tos,
        legal: localData.legal,
        infrastructure: localData.infrastructure,
        about: localData.about,
        categories: localData.categories,
        locations: localData.locations,
        nodes: localData.nodes
      });

      // 3. Sync Plans
      const updatedPlans = [...localData.plans];
      for (let i = 0; i < updatedPlans.length; i++) {
        const plan = updatedPlans[i];
        if (plan.id.startsWith('TEMP_')) {
          const { id: _, ...planData } = plan; 
          const realId = await dataService.addPlan(planData);
          if (realId) updatedPlans[i] = { ...plan, id: realId };
        } else {
          await dataService.updatePlan(plan.id, plan);
        }
      }

      // 4. Sync Testimonials
      const updatedTestimonials = [...localData.testimonials];
      for (let i = 0; i < updatedTestimonials.length; i++) {
        const t = updatedTestimonials[i];
        if (t.id.startsWith('TEMP_')) {
          const { id: _, ...tData } = t;
          const realId = await dataService.addTestimonial(tData);
          if (realId) updatedTestimonials[i] = { ...t, id: realId };
        } else {
          await dataService.updateTestimonial(t.id, t);
        }
      }

      const finalData = { 
        ...localData, 
        plans: updatedPlans, 
        testimonials: updatedTestimonials 
      };
      
      setLocalData(finalData);
      setData(finalData);
      setPendingDeletes({ plans: [], testimonials: [], admins: [] });
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
      loadAdmins();
    } catch (e) {
      console.error("Save failed:", e);
    } finally {
      setIsSaving(false);
    }
  };

  const seedDatabase = async () => {
     if (!window.confirm("This will restore default site configuration, plans, and testimonials into Firebase. Continue?")) return;
     setIsSeeding(true);
     try {
        const success = await dataService.seedAllDefaultData(DEFAULT_DATA);
        if (success) {
          setLocalData(DEFAULT_DATA);
          setData(DEFAULT_DATA);
          alert("Database seeded with default data successfully!");
        } else {
          alert("Seeding incomplete. Check console.");
        }
     } catch (e) {
        console.error(e);
        alert("Seed failed. Check console.");
     } finally {
        setIsSeeding(false);
     }
  };

  const updateSettings = (key: string, value: any) => {
    setLocalData({ ...localData, settings: { ...localData.settings, [key]: value } });
  };

  const addPlan = () => {
    const newPlanWithTempId: Plan = {
      id: `TEMP_${Date.now()}`,
      name: 'New Hosting Plan',
      price: '299',
      price_inr: '299',
      badge: 'Starter',
      category: localData.categories[0] || 'WEB-HOSTING',
      location: localData.locations[0] || 'India (Mumbai)',
      node: localData.nodes[0] || 'AMD Ryzen 9 5950X',
      desc: 'High-performance hosting plan with instant auto-provisioning.',
      features: ['15 GB NVMe Storage', '1 GB RAM / 1 vCPU', 'Free SSL & Unmetered Bandwidth']
    };
    
    setLocalData({ ...localData, plans: [...localData.plans, newPlanWithTempId] });
  };

  const updatePlan = (id: string, updates: Partial<Plan>) => {
    setLocalData({
      ...localData,
      plans: localData.plans.map(p => p.id === id ? { ...p, ...updates } : p)
    });
  };

  const removePlan = (id: string) => {
    if (!id.startsWith('TEMP_')) {
      setPendingDeletes(prev => ({ ...prev, plans: [...prev.plans, id] }));
    }
    setLocalData({ ...localData, plans: localData.plans.filter(p => p.id !== id) });
  };

  if (!user) {
    return (
      <div className="fixed inset-0 z-[1000] bg-[#07050d] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full p-10 bg-[#0f0b1a] border border-purple-900/40 rounded-3xl shadow-2xl text-center">
          <div className="w-16 h-16 bg-purple-600/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-purple-500/20">
            <Lock className="text-purple-400" size={32} />
          </div>
          <h2 className="text-3xl font-display tracking-tight text-white mb-4">Secure Admin Access</h2>
          <p className="text-slate-400 mb-8 font-light text-sm leading-relaxed">
            Authentication required to access HectorHosting global control station.
          </p>
          <button 
            onClick={() => authService.loginWithGoogle()}
            className="w-full py-4 bg-purple-600 text-white font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/30"
          >
            <Chrome size={20} />
            Login with Admin Account
          </button>
          <button onClick={onClose} className="mt-6 text-slate-500 text-xs uppercase tracking-widest font-bold hover:text-white transition-colors">
            Return to Front
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-[1000] bg-[#07050d] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full p-10 bg-[#0f0b1a] border border-red-500/20 rounded-3xl shadow-2xl text-center">
          <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-red-500/30">
            <ShieldAlert className="text-red-400" size={32} />
          </div>
          <h2 className="text-3xl font-display tracking-tight text-white mb-4">Access Restricted</h2>
          <div className="bg-[#140e25] rounded-xl p-4 mb-8 text-left border border-purple-900/30">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">User ID</p>
            <p className="text-xs text-purple-300 font-mono break-all">{user.uid}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-4 mb-1">Email</p>
            <p className="text-xs text-white truncate">{user.email}</p>
          </div>
          <p className="text-slate-400 mb-8 text-xs font-light leading-relaxed">
            Your account does not have administrative privileges. Add the User ID above to your <code className="text-purple-400 font-mono">admins</code> collection in Firebase to grant access.
          </p>
          <button 
            onClick={() => authService.logout()}
            className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-white/10 transition-all"
          >
            Switch Account
          </button>
          <button onClick={onClose} className="mt-6 text-slate-500 text-xs uppercase tracking-widest font-bold hover:text-white transition-colors">
            Return to Front
          </button>
        </div>
      </div>
    );
  }

  const sidebarGroups = [
    {
      title: 'General & Site Config',
      items: [
        { id: 'dashboard', label: 'Overview', icon: Layout },
        { id: 'settings', label: 'Site & Brand Config', icon: SettingsIcon },
        { id: 'appearance', label: 'Visual & Theme', icon: Palette },
      ]
    },
    {
      title: 'Hosting & Products',
      items: [
        { id: 'plans', label: 'Hosting Plans', icon: Package },
        { id: 'categories', label: 'Plan Categories', icon: ListIcon },
        { id: 'locations', label: 'Datacenters', icon: Globe },
        { id: 'nodes', label: 'Hardware Specs', icon: Cpu },
      ]
    },
    {
      title: 'Content & Legal',
      items: [
        { id: 'about', label: 'About & Infrastructure', icon: Database },
        { id: 'policies', label: 'Legal & Policies', icon: FileText },
      ]
    },
    {
      title: 'Clients & Access',
      items: [
        { id: 'testimonials', label: 'Client Reviews', icon: MessageSquare },
        { id: 'feedback', label: 'Support Feed', icon: MessageSquare },
        { id: 'admins', label: 'System Admins', icon: Fingerprint },
      ]
    }
  ];

  // Filtered plans list
  const filteredPlans = localData.plans.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(planSearch.toLowerCase()) || 
                          p.desc.toLowerCase().includes(planSearch.toLowerCase()) ||
                          p.location.toLowerCase().includes(planSearch.toLowerCase());
    const matchesCategory = planCategoryFilter === 'ALL' || p.category === planCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-[1000] bg-[#07050d] flex overflow-hidden font-sans text-slate-200">
      {/* Sidebar Navigation */}
      <aside className="w-72 bg-[#0a0714] border-r border-purple-900/30 flex flex-col pt-6">
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-600/30">
               <Shield className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-wider text-white font-sans uppercase">HECTOR_OS</h2>
              <p className="text-[9px] text-purple-400 font-mono tracking-widest uppercase">Admin Station 5.0</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 space-y-6 pb-8 custom-scrollbar">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              <h3 className="px-3 text-[10px] uppercase tracking-[0.25em] font-bold text-slate-500 mb-2">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      activeTab === item.id 
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 font-bold' 
                        : 'text-slate-400 hover:bg-purple-950/40 hover:text-white'
                    }`}
                  >
                    <item.icon size={16} className={activeTab === item.id ? 'text-white' : 'text-purple-400'} />
                    {item.label}
                    {activeTab === item.id && <ChevronRight size={12} className="ml-auto" />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-purple-900/30 bg-[#07050d]">
          <div className="px-3 py-2.5 mb-2 flex items-center gap-3 rounded-xl bg-purple-950/20 border border-purple-900/30">
            <div className="w-8 h-8 rounded-full bg-purple-600/30 flex items-center justify-center text-xs font-bold text-purple-300 border border-purple-500/30">
              {user.email?.[0].toUpperCase()}
            </div>
            <div className="min-w-0">
               <p className="text-[11px] text-white font-bold truncate">{user.email}</p>
               <p className="text-[9px] text-purple-400 uppercase tracking-widest font-mono">Root Administrator</p>
            </div>
          </div>
          <button 
            onClick={() => authService.logout()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={16} />
            Command Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#07050d]">
        {/* Top Header */}
        <header className="h-16 border-b border-purple-900/30 flex items-center justify-between px-8 bg-[#0a0714]">
          <div className="flex items-center gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              {sidebarGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.label}
            </h3>
            {isSaved && (
              <motion.span 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/30 uppercase font-mono font-bold flex items-center gap-1.5"
              >
                <Check size={12} /> Sync Saved to Firebase
              </motion.span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={save}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-500 disabled:opacity-50 transition-all shadow-lg shadow-purple-600/30"
            >
              {isSaving ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {isSaving ? 'SAVING CHANGES...' : 'SAVE ALL CONFIG'}
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-purple-950/40 transition-colors">
              <X size={20} />
            </button>
          </div>
        </header>

        {/* Tab Content body */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            
            {/* --- TAB 1: DASHBOARD OVERVIEW --- */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8 max-w-6xl"
              >
                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Total Hosting Plans', value: localData.plans.length, icon: Package, color: 'text-purple-400' },
                    { label: 'Datacenter Regions', value: localData.locations.length, icon: Globe, color: 'text-cyan-400' },
                    { label: 'Live Client Reviews', value: localData.testimonials.length, icon: Users, color: 'text-emerald-400' },
                    { label: 'Support Transmissions', value: localData.feedbacks.length, icon: MessageSquare, color: 'text-amber-400' },
                  ].map((stat, i) => (
                    <div key={i} className="p-6 bg-[#0e0a1a] border border-purple-900/40 rounded-2xl shadow-lg">
                      <stat.icon className={`${stat.color} mb-3`} size={24} />
                      <div className="text-3xl font-extrabold text-white font-mono">{stat.value}</div>
                      <div className="text-[11px] text-slate-400 uppercase tracking-wider mt-1 font-semibold">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* System Status Banner */}
                <div className="p-6 bg-[#0e0a1a] border border-purple-900/40 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-600/20 border border-purple-500/30 rounded-2xl flex items-center justify-center text-purple-400">
                      <Shield size={24} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">System Status: Active & Operational</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Primary currency is locked to Indian Rupees (₹ INR). Firestore database sync is online.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-mono font-bold">
                      🇮🇳 INR Active
                    </span>
                    <span className="px-3 py-1 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-lg text-xs font-mono font-bold">
                      Firebase Connected
                    </span>
                  </div>
                </div>

                {/* Database Reset / Push Defaults Card */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8">
                   <div className="max-w-xl">
                      <h4 className="text-lg font-bold text-white mb-2 flex items-center gap-2.5">
                         <Database className="text-purple-400" size={20} /> Cloud Database Initialization
                      </h4>
                      <p className="text-slate-400 text-xs font-light leading-relaxed">
                         If initializing or resetting, push default Indian hosting plans, hardware specs, and datacenter locations to your cloud database.
                      </p>
                   </div>
                   <button 
                      onClick={seedDatabase}
                      disabled={isSeeding}
                      className="px-6 py-3 bg-purple-600 text-white font-bold rounded-xl flex items-center gap-2.5 hover:bg-purple-500 transition-all disabled:opacity-50 shadow-lg shadow-purple-600/30 text-xs"
                   >
                      {isSeeding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Database size={16} />}
                      {isSeeding ? 'INITIALIZING...' : 'PUSH DEFAULTS TO CLOUD'}
                   </button>
                </div>
              </motion.div>
            )}

            {/* --- TAB 2: SITE & BRAND CONFIGURATION --- */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                {/* 1. Identity & Branding */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-6">
                  <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                    <Globe size={16} className="text-purple-400" /> Identity & Branding
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Site Name</label>
                      <input 
                        type="text" 
                        value={localData.settings.site_name}
                        onChange={(e) => updateSettings('site_name', e.target.value)}
                        placeholder="e.g. HectorHosting"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Brand Header Text</label>
                      <input 
                        type="text" 
                        value={localData.settings.brand_name || 'HectorHosting'}
                        onChange={(e) => updateSettings('brand_name', e.target.value)}
                        placeholder="e.g. HectorHosting"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Site Tagline</label>
                      <input 
                        type="text" 
                        value={localData.settings.tagline}
                        onChange={(e) => updateSettings('tagline', e.target.value)}
                        placeholder="e.g. Enterprise Hosting. Uncompromising Performance."
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Global Top Announcement Alert Banner */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                      <Megaphone size={16} className="text-yellow-400" /> Global Top Announcement Alert Banner
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <span className="text-xs text-slate-300 font-semibold">Enable Banner:</span>
                      <input 
                        type="checkbox" 
                        checked={localData.settings.show_announcement ?? true}
                        onChange={(e) => updateSettings('show_announcement', e.target.checked)}
                        className="w-4 h-4 rounded border-purple-900 bg-[#140e25] text-purple-600 focus:ring-purple-500"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Banner Announcement Text</label>
                    <input 
                      type="text" 
                      value={localData.settings.announcement_text || ''}
                      onChange={(e) => updateSettings('announcement_text', e.target.value)}
                      placeholder="e.g. ⚡ Monsoon Special: 20% OFF on all KVM VPS & Game Servers with code HECTOR20!"
                      className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                    />
                  </div>
                </div>

                {/* 3. Contact & Support Details */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-6">
                  <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                    <Mail size={16} className="text-cyan-400" /> Contact & Portal Links
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Support Email</label>
                      <input 
                        type="email" 
                        value={localData.settings.support_email || ''}
                        onChange={(e) => updateSettings('support_email', e.target.value)}
                        placeholder="support@hectorhosting.com"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">WhatsApp Support Number (Country Code + Number)</label>
                      <input 
                        type="text" 
                        value={localData.settings.whatsapp_number}
                        onChange={(e) => updateSettings('whatsapp_number', e.target.value)}
                        placeholder="e.g. 919876543210"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Discord Server Community Link</label>
                      <input 
                        type="text" 
                        value={localData.settings.discord_url || ''}
                        onChange={(e) => updateSettings('discord_url', e.target.value)}
                        placeholder="https://discord.gg/hectorhosting"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Client Billing Portal URL</label>
                      <input 
                        type="text" 
                        value={localData.settings.billing_url || ''}
                        onChange={(e) => updateSettings('billing_url', e.target.value)}
                        placeholder="https://billing.hectorhosting.com"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. WhatsApp Ordering Message Customizer */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-6">
                  <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                    <PhoneCall size={16} className="text-emerald-400" /> Instant Order Message Template (WhatsApp)
                  </h4>
                  <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                    Custom template used when clients click "Order Now". Available variables: <code className="text-purple-300 font-mono">{'{plan}'}</code>, <code className="text-purple-300 font-mono">{'{price}'}</code>, <code className="text-purple-300 font-mono">{'{currency}'}</code>, <code className="text-purple-300 font-mono">{'{features}'}</code>.
                  </p>
                  <div>
                    <textarea 
                      value={localData.settings.whatsapp_message}
                      onChange={(e) => updateSettings('whatsapp_message', e.target.value)}
                      rows={4}
                      className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none font-mono"
                    />
                  </div>
                </div>

                {/* 5. Indian UPI Payment Details */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-6">
                  <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                    <QrCode size={16} className="text-amber-400" /> Indian UPI & Payment Settings
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">UPI ID for Direct Transfers</label>
                      <input 
                        type="text" 
                        value={localData.settings.upi_id || ''}
                        onChange={(e) => updateSettings('upi_id', e.target.value)}
                        placeholder="e.g. hectorhosting@upi"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Payment Note / Instructions</label>
                      <input 
                        type="text" 
                        value={localData.settings.payment_instructions || ''}
                        onChange={(e) => updateSettings('payment_instructions', e.target.value)}
                        placeholder="e.g. Include invoice number in payment reference note."
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. System Maintenance System */}
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-widest flex items-center gap-2">
                      <AlertTriangle size={16} className="text-amber-400" /> Emergency System Maintenance Mode
                    </h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <span className="text-xs text-slate-300 font-semibold">Maintenance Active:</span>
                      <input 
                        type="checkbox" 
                        checked={localData.settings.maintenance_mode || false}
                        onChange={(e) => updateSettings('maintenance_mode', e.target.checked)}
                        className="w-4 h-4 rounded border-purple-900 bg-[#140e25] text-amber-600 focus:ring-amber-500"
                      />
                    </label>
                  </div>
                  {localData.settings.maintenance_mode && (
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Maintenance Alert Banner Message</label>
                      <input 
                        type="text" 
                        value={localData.settings.maintenance_message || ''}
                        onChange={(e) => updateSettings('maintenance_message', e.target.value)}
                        placeholder="e.g. Scheduled system maintenance in progress. Active servers are unaffected."
                        className="w-full bg-[#140e25] border border-amber-500/40 rounded-xl p-3 text-xs text-amber-200 focus:border-amber-500 outline-none"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* --- TAB 3: HOSTING PLANS MANAGER --- */}
            {activeTab === 'plans' && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Search & Filter Bar */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#0e0a1a] border border-purple-900/40 p-4 rounded-2xl">
                  <div className="flex-1 flex items-center gap-3 bg-[#140e25] px-4 py-2.5 rounded-xl border border-purple-900/30">
                    <Search size={16} className="text-purple-400" />
                    <input 
                      type="text" 
                      placeholder="Search plans by name, spec, or datacenter..."
                      value={planSearch}
                      onChange={e => setPlanSearch(e.target.value)}
                      className="bg-transparent text-xs text-white placeholder-slate-500 outline-none w-full"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={planCategoryFilter}
                      onChange={e => setPlanCategoryFilter(e.target.value)}
                      className="bg-[#140e25] border border-purple-900/40 rounded-xl px-3 py-2.5 text-xs text-slate-200 font-semibold outline-none"
                    >
                      <option value="ALL">All Categories ({localData.plans.length})</option>
                      {localData.categories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>

                    <button 
                      onClick={addPlan}
                      className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/30 whitespace-nowrap"
                    >
                      <Plus size={16} />
                      Create New Plan
                    </button>
                  </div>
                </div>

                {/* Plans List */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {filteredPlans.map((plan) => (
                    <div key={plan.id} className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-4 shadow-lg group">
                      <div className="flex justify-between items-start gap-4 pb-4 border-b border-purple-900/30">
                         <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                               <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Plan Title</label>
                               <input 
                                  type="text"
                                  value={plan.name}
                                  onChange={e => updatePlan(plan.id, { name: e.target.value })}
                                  className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2.5 text-xs text-white font-bold"
                               />
                            </div>
                            <div>
                               <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Monthly Price (INR ₹)</label>
                               <input 
                                  type="text"
                                  value={plan.price_inr || plan.price}
                                  onChange={e => updatePlan(plan.id, { price_inr: e.target.value, price: e.target.value })}
                                  className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2.5 text-xs text-purple-300 font-mono font-bold"
                               />
                            </div>
                         </div>
                         <button 
                            onClick={() => removePlan(plan.id)}
                            className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                            title="Delete Plan"
                          >
                           <Trash2 size={16} />
                         </button>
                      </div>

                      {/* Dropdowns row */}
                      <div className="grid grid-cols-3 gap-3">
                         <div>
                            <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Category</label>
                            <select 
                               value={plan.category}
                               onChange={e => updatePlan(plan.id, { category: e.target.value })}
                               className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2 text-xs text-slate-200 font-semibold"
                            >
                               {localData.categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                         </div>
                         <div>
                            <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Datacenter Region</label>
                            <select 
                               value={plan.location}
                               onChange={e => updatePlan(plan.id, { location: e.target.value })}
                               className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2 text-xs text-slate-200 font-semibold"
                            >
                               {localData.locations.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                         </div>
                         <div>
                            <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Hardware Spec / CPU</label>
                            <select 
                               value={plan.node}
                               onChange={e => updatePlan(plan.id, { node: e.target.value })}
                               className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2 text-xs text-slate-200 font-semibold"
                            >
                               {localData.nodes.map(n => <option key={n} value={n}>{n}</option>)}
                            </select>
                         </div>
                      </div>

                      {/* Badge & Description */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                         <div>
                            <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Badge (e.g. Popular)</label>
                            <input 
                               type="text"
                               value={plan.badge || ''}
                               onChange={e => updatePlan(plan.id, { badge: e.target.value })}
                               className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2 text-xs text-slate-200"
                            />
                         </div>
                         <div className="sm:col-span-2">
                            <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Short Description</label>
                            <input 
                               type="text"
                               value={plan.desc || ''}
                               onChange={e => updatePlan(plan.id, { desc: e.target.value })}
                               placeholder="High performance web hosting..."
                               className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2 text-xs text-slate-200"
                            />
                         </div>
                      </div>

                      {/* Features List */}
                      <div>
                         <label className="text-[9px] text-slate-400 uppercase font-bold mb-1 block">Features List (One feature per line)</label>
                         <textarea 
                            value={plan.features.join('\n')}
                            onChange={e => updatePlan(plan.id, { features: e.target.value.split('\n').filter(Boolean) })}
                            className="w-full bg-[#140e25] border border-purple-900/40 rounded-lg p-2.5 text-xs text-slate-200 h-28 font-mono leading-relaxed"
                         />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* --- TAB 4: DATACENTERS & REGIONS --- */}
            {activeTab === 'locations' && (
              <motion.div
                key="locations"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-6">
                       <div>
                          <h4 className="text-base font-bold text-white uppercase tracking-widest">Global Datacenter Locations</h4>
                          <p className="text-xs text-slate-400 mt-0.5">Regions available for deployment in instant order options</p>
                       </div>
                       <button 
                          onClick={() => setLocalData({ ...localData, locations: [...localData.locations, ''] })}
                          className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-500 shadow-lg shadow-purple-600/30"
                       >
                          <Plus size={16} /> Add Datacenter Region
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {localData.locations.map((loc, i) => (
                          <div key={i} className="flex items-center gap-3 p-3.5 bg-[#140e25] border border-purple-900/40 rounded-2xl group hover:border-purple-500/50 transition-all">
                             <div className="w-9 h-9 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-400 border border-purple-500/20">
                                <Globe size={18} />
                             </div>
                             <input 
                                type="text"
                                value={loc}
                                placeholder="Region Name (e.g. India (Mumbai))"
                                onChange={e => {
                                   const newLocs = [...localData.locations];
                                   newLocs[i] = e.target.value;
                                   setLocalData({ ...localData, locations: newLocs });
                                }}
                                className="flex-1 bg-transparent border-none p-0 text-xs text-white outline-none font-bold"
                             />
                             <button 
                                onClick={() => setLocalData({ ...localData, locations: localData.locations.filter((_, idx) => idx !== i) })}
                                className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {/* --- TAB 5: HARDWARE SPECS NODES --- */}
            {activeTab === 'nodes' && (
              <motion.div
                key="nodes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-6">
                       <div>
                          <h4 className="text-base font-bold text-white uppercase tracking-widest">Hardware Node Specifications</h4>
                          <p className="text-xs text-slate-400 mt-0.5">CPU & compute configurations assigned to hosting tiers</p>
                       </div>
                       <button 
                          onClick={() => setLocalData({ ...localData, nodes: [...localData.nodes, ''] })}
                          className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-500 shadow-lg shadow-purple-600/30"
                       >
                          <Plus size={16} /> Add Hardware Spec
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {localData.nodes.map((node, i) => (
                          <div key={i} className="flex items-center gap-3 p-3.5 bg-[#140e25] border border-purple-900/40 rounded-2xl group hover:border-purple-500/50 transition-all">
                             <div className="w-9 h-9 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-400 border border-purple-500/20">
                                <Cpu size={18} />
                             </div>
                             <input 
                                type="text"
                                value={node}
                                placeholder="CPU / Spec (e.g. AMD Ryzen 9 5950X)"
                                onChange={e => {
                                   const newNodes = [...localData.nodes];
                                   newNodes[i] = e.target.value;
                                   setLocalData({ ...localData, nodes: newNodes });
                                }}
                                className="flex-1 bg-transparent border-none p-0 text-xs text-white outline-none font-bold"
                             />
                             <button 
                                onClick={() => setLocalData({ ...localData, nodes: localData.nodes.filter((_, idx) => idx !== i) })}
                                className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {/* --- TAB 6: PLAN CATEGORIES --- */}
            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-6">
                       <div>
                          <h4 className="text-base font-bold text-white uppercase tracking-widest">Plan Classifications & Categories</h4>
                          <p className="text-xs text-slate-400 mt-0.5">Categories used to filter plans on pricing pages</p>
                       </div>
                       <button 
                          onClick={() => setLocalData({ ...localData, categories: [...localData.categories, ''] })}
                          className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-500 shadow-lg shadow-purple-600/30"
                       >
                          <Plus size={16} /> Add Category
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {localData.categories.map((cat, i) => (
                          <div key={i} className="flex items-center gap-3 p-3.5 bg-[#140e25] border border-purple-900/40 rounded-2xl group hover:border-purple-500/50 transition-all">
                             <div className="w-9 h-9 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-400 border border-purple-500/20">
                                <ListIcon size={18} />
                             </div>
                             <input 
                                type="text"
                                value={cat}
                                placeholder="Category Name (e.g. GAME-SERVER)"
                                onChange={e => {
                                   const newCats = [...localData.categories];
                                   newCats[i] = e.target.value;
                                   setLocalData({ ...localData, categories: newCats });
                                }}
                                className="flex-1 bg-transparent border-none p-0 text-xs text-white outline-none font-bold font-mono"
                             />
                             <button 
                                onClick={() => setLocalData({ ...localData, categories: localData.categories.filter((_, idx) => idx !== i) })}
                                className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {/* --- TAB 7: VISUAL DESIGN & THEME --- */}
            {activeTab === 'appearance' && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl space-y-8"
              >
                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-6 uppercase tracking-wider flex items-center gap-2">
                       <Palette size={16} className="text-purple-400" /> Primary Color Palette Accent
                    </h4>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                       {COLORS.map(c => (
                          <button 
                             key={c.id}
                             onClick={() => updateSettings('color', c.id)}
                             className={`group flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                                localData.settings.color === c.id ? 'border-purple-500 bg-purple-600/20' : 'border-purple-900/30 hover:border-purple-500/50'
                             }`}
                          >
                             <div 
                                className="w-8 h-8 rounded-full border border-white/20 shadow-lg"
                                style={{ backgroundColor: c.hex }}
                             />
                             <span className="text-[10px] uppercase font-bold text-slate-300">{c.label}</span>
                          </button>
                       ))}
                    </div>
                 </div>

                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-6 uppercase tracking-wider flex items-center gap-2">
                       <Type size={16} className="text-purple-400" /> Global Display Typography
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                       {FONTS.map(f => (
                          <button 
                             key={f.id}
                             onClick={() => updateSettings('font', f.id)}
                             className={`flex flex-col items-center gap-2 p-6 rounded-xl border transition-all ${
                                localData.settings.font === f.id ? 'border-purple-500 bg-purple-600/20' : 'border-purple-900/30 hover:border-purple-500/50'
                             }`}
                          >
                             <span className={`text-2xl mb-1 text-white ${f.id === 'bebas' ? 'font-display' : 'font-sans font-extrabold'}`}>HECTOR</span>
                             <span className="text-[10px] uppercase font-bold text-slate-300">{f.name}</span>
                          </button>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {/* --- TAB 9: ABOUT & INFRASTRUCTURE CONTENT --- */}
            {activeTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8 max-w-4xl"
              >
                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-4 uppercase tracking-wider">About Us Section Content</h4>
                    <textarea 
                       value={localData.about}
                       onChange={e => setLocalData({ ...localData, about: e.target.value })}
                       className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-4 text-xs text-white focus:border-purple-500 outline-none h-48 font-light leading-relaxed"
                    />
                 </div>

                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-4 uppercase tracking-wider">Infrastructure Specs Details</h4>
                    <textarea 
                       value={localData.infrastructure}
                       onChange={e => setLocalData({ ...localData, infrastructure: e.target.value })}
                       className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-4 text-xs text-white focus:border-purple-500 outline-none h-48 font-light leading-relaxed"
                    />
                 </div>
              </motion.div>
            )}

            {/* --- TAB 10: LEGAL & POLICY CENTER --- */}
            {activeTab === 'policies' && (
              <motion.div
                key="policies"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8 max-w-4xl"
              >
                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-4 uppercase tracking-wider">Privacy Policy Statement</h4>
                    <textarea 
                       value={localData.privacy}
                       onChange={e => setLocalData({ ...localData, privacy: e.target.value })}
                       className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-4 text-xs text-white focus:border-purple-500 outline-none h-36 font-light leading-relaxed"
                    />
                 </div>

                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-4 uppercase tracking-wider">Refund Policy Statement</h4>
                    <textarea 
                       value={localData.refund}
                       onChange={e => setLocalData({ ...localData, refund: e.target.value })}
                       className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-4 text-xs text-white focus:border-purple-500 outline-none h-36 font-light leading-relaxed"
                    />
                 </div>

                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-4 uppercase tracking-wider">Terms of Service</h4>
                    <textarea 
                       value={localData.tos}
                       onChange={e => setLocalData({ ...localData, tos: e.target.value })}
                       className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-4 text-xs text-white focus:border-purple-500 outline-none h-36 font-light leading-relaxed"
                    />
                 </div>

                 <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-purple-300 mb-4 uppercase tracking-wider">Legal Notices & Disclaimers</h4>
                    <textarea 
                       value={localData.legal}
                       onChange={e => setLocalData({ ...localData, legal: e.target.value })}
                       className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-4 text-xs text-white focus:border-purple-500 outline-none h-36 font-light leading-relaxed"
                    />
                 </div>
              </motion.div>
            )}

            {/* --- TAB 11: CLIENT REVIEWS --- */}
            {activeTab === 'testimonials' && (
              <motion.div
                key="testimonials"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-widest">Client Testimonials & Reviews</h4>
                  <button 
                    onClick={() => {
                       const newT: Testimonial = { 
                          id: `TEMP_${Date.now()}`,
                          name: 'New Verified Client', 
                          logo: '⚡', 
                          server: 'Ryzen KVM VPS Plan', 
                          note: 'Outstanding uptime and ultra low latency nodes!' 
                       };
                       setLocalData({ ...localData, testimonials: [...localData.testimonials, newT] });
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/30"
                  >
                    <Plus size={16} />
                    Add Review
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {localData.testimonials.map((t) => (
                    <div key={t.id} className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl space-y-4 shadow-lg group">
                       <div className="flex justify-between items-center mb-2">
                          <input 
                             type="text"
                             value={t.name}
                             onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, name: e.target.value } : item) })}
                             className="bg-transparent border-b border-purple-900/40 text-white font-bold text-sm outline-none focus:border-purple-500"
                          />
                          <button 
                             onClick={() => {
                                if (!t.id.startsWith('TEMP_')) {
                                   setPendingDeletes(prev => ({ ...prev, testimonials: [...prev.testimonials, t.id] }));
                                }
                                setLocalData({ ...localData, testimonials: localData.testimonials.filter(item => item.id !== t.id) });
                             }}
                             className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                          >
                             <Trash2 size={16} />
                          </button>
                       </div>
                       <textarea 
                          value={t.note}
                          onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, note: e.target.value } : item) })}
                          className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-slate-200 h-24 outline-none font-light"
                       />
                       <div className="flex gap-4">
                          <input 
                             type="text"
                             placeholder="Logo Emoji"
                             value={t.logo}
                             onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, logo: e.target.value } : item) })}
                             className="w-20 bg-[#140e25] border border-purple-900/40 rounded-xl p-2.5 text-xs text-center text-white"
                          />
                          <input 
                             type="text"
                             placeholder="Hosting Plan Name"
                             value={t.server}
                             onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, server: e.target.value } : item) })}
                             className="flex-1 bg-[#140e25] border border-purple-900/40 rounded-xl p-2.5 text-xs text-slate-200"
                          />
                       </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* --- TAB 12: SUPPORT FEEDBACK --- */}
            {activeTab === 'feedback' && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 max-w-4xl"
              >
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-widest">Incoming Support & User Feedback Transmissions</h4>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400 uppercase font-bold">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                    Live Transmission Stream
                  </div>
                </div>

                <div className="space-y-4">
                  {localData.feedbacks.length === 0 ? (
                    <div className="p-16 bg-[#0e0a1a] border border-dashed border-purple-900/40 rounded-3xl text-center">
                      <p className="text-slate-400 text-xs">No feedback transmissions captured yet.</p>
                    </div>
                  ) : (
                    localData.feedbacks.map((fb) => (
                      <div key={fb.id} className="bg-[#0e0a1a] border border-purple-900/40 p-6 rounded-2xl flex gap-6 items-start">
                        <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-300 text-base font-bold font-mono">
                          {fb.rating}★
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-2">
                             <h4 className="font-bold text-white text-sm">{fb.name || 'Anonymous User'}</h4>
                             <span className="text-[10px] font-mono text-slate-500">{fb.time}</span>
                          </div>
                          <p className="text-xs text-slate-300 font-light leading-relaxed">
                            "{fb.msg}"
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* --- TAB 13: SYSTEM ADMIN OPERATORS --- */}
            {activeTab === 'admins' && (
              <motion.div
                key="admins"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-3xl flex items-center justify-between gap-8">
                  <div className="max-w-xl">
                    <h4 className="text-lg font-bold text-white mb-2 flex items-center gap-2.5">
                      <Shield className="text-purple-400" size={20} /> Infrastructure Access Control
                    </h4>
                    <p className="text-slate-400 text-xs font-light">
                      Grant administrative privileges to additional team members by adding their Firebase User UID.
                    </p>
                  </div>
                  <UserPlus className="text-purple-500/30" size={56} />
                </div>

                <div className="bg-[#0e0a1a] border border-purple-900/40 p-8 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2">
                    <Plus size={16} className="text-purple-400" /> Add New Admin Operator
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Firebase UID</label>
                      <input 
                        type="text" 
                        value={newAdmin.uid}
                        onChange={(e) => setNewAdmin({ ...newAdmin, uid: e.target.value })}
                        placeholder="e.g. xY7z... (from Firebase Auth)"
                        className="w-full bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white font-mono focus:border-purple-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2 block">Operator Email</label>
                      <div className="flex gap-2">
                        <input 
                          type="email" 
                          value={newAdmin.email}
                          onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                          placeholder="admin@hectorhosting.com"
                          className="flex-1 bg-[#140e25] border border-purple-900/40 rounded-xl p-3 text-xs text-white focus:border-purple-500 outline-none"
                        />
                        <button 
                          onClick={async () => {
                            if (!newAdmin.uid || !newAdmin.email) return;
                            await dataService.addAdmin(newAdmin.uid, newAdmin.email);
                            setNewAdmin({ uid: '', email: '' });
                            loadAdmins();
                          }}
                          className="px-6 py-3 bg-purple-600 text-white font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-purple-500 shadow-lg shadow-purple-600/30"
                        >
                          Grant
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0e0a1a] border border-purple-900/40 rounded-2xl overflow-hidden">
                  <div className="px-8 py-5 border-b border-purple-900/30 bg-[#140e25]">
                    <h4 className="text-xs font-bold text-white uppercase tracking-widest">Active Root Operators</h4>
                  </div>
                  <div className="divide-y divide-purple-900/30">
                    {admins.map((adm) => (
                      <div key={adm.uid} className="px-8 py-4 flex items-center justify-between group hover:bg-purple-950/20 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
                            <Fingerprint size={20} />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">{adm.email}</div>
                            <div className="text-[10px] text-purple-400 font-mono uppercase tracking-widest">{adm.uid}</div>
                          </div>
                        </div>
                        {adm.uid !== user.uid && (
                          <button 
                            onClick={async () => {
                              if (!window.confirm(`Revoke admin access for ${adm.email}?`)) return;
                              await dataService.deleteAdmin(adm.uid);
                              loadAdmins();
                            }}
                            className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        {adm.uid === user.uid && (
                          <span className="text-[10px] font-bold text-purple-300 uppercase tracking-widest px-3 py-1 bg-purple-600/20 rounded-full border border-purple-500/30">Self</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
