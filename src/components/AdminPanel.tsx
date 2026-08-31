import React, { useState, useEffect } from 'react';
import { 
  X, Save, Layout, Settings as SettingsIcon, Package, Users, MessageSquare, 
  Shield, Palette, Type, LogOut, ChevronRight, Plus, Trash2, ShieldAlert, Lock, Chrome,
  FileText, List as ListIcon, Database, Check, UserPlus, Fingerprint, Globe, Cpu,
  RefreshCw, Layers, Link as LinkIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppData, Plan, Testimonial } from '../types';
import { COLORS, FONTS, DEFAULT_DATA } from '../constants';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import { whmcsService } from '../services/whmcsService';
import { User as FirebaseUser } from 'firebase/auth';

interface AdminPanelProps {
  data: AppData;
  setData: (data: AppData) => void;
  onClose: () => void;
  user: FirebaseUser | null;
  isAdmin: boolean;
}

type Tab = 'dashboard' | 'settings' | 'plans' | 'testimonials' | 'appearance' | 'policies' | 'categories' | 'locations' | 'nodes' | 'about' | 'infrastructure' | 'tos_legal' | 'admins' | 'feedback' | 'whmcs' | 'users' | 'orders' | 'invoices';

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
  const [whmcsLogs, setWhmcsLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [isRefreshingLogs, setIsRefreshingLogs] = useState(false);
  const [configStatus, setConfigStatus] = useState<any>(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(false);
  const [isLoadingAdminData, setIsLoadingAdminData] = useState(false);

  useEffect(() => {
    if (activeTab === 'whmcs') {
      refreshWhmcsLogs();
      refreshConfigStatus();
    } else if (['users', 'orders', 'invoices'].includes(activeTab)) {
      loadAdminData();
    }
  }, [activeTab]);

  const loadAdminData = async () => {
    setIsLoadingAdminData(true);
    try {
      const [u, o, i] = await Promise.all([
        whmcsService.getClients(),
        whmcsService.getAllOrders(),
        whmcsService.getAllInvoices()
      ]);
      setUsers(u.clients?.client || []);
      setOrders(o.orders?.order || []);
      setInvoices(i.invoices?.invoice || []);
    } catch (e) {
      console.error("Failed to load admin data", e);
    } finally {
      setIsLoadingAdminData(false);
    }
  };

  const refreshConfigStatus = async () => {
    setIsLoadingConfig(true);
    try {
      const data = await whmcsService.testConfig();
      setConfigStatus(data);
    } catch (e) {
      console.error("Config fetch error", e);
    } finally {
      setIsLoadingConfig(false);
    }
  };

  const refreshWhmcsLogs = async () => {
    setIsRefreshingLogs(true);
    try {
      const data = await whmcsService.getLogs();
      setWhmcsLogs(data);
    } catch (e) {
      console.error("Failed to fetch logs", e);
    } finally {
      setIsRefreshingLogs(false);
    }
  };

  const syncWhmcsProducts = async () => {
    setIsSaving(true);
    try {
      const data = await whmcsService.getProducts();
      await refreshWhmcsLogs();
      if (data.result === 'success' && data.products.product) {
        alert(`Successfully fetched ${data.products.product.length} products from WHMCS!`);
      } else {
        alert("Failed to fetch products: " + (data.message || "Unknown error"));
      }
    } catch (e: any) {
      await refreshWhmcsLogs();
      alert("Sync error: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const testWhmcsConnection = async () => {
    setIsSaving(true);
    try {
      const res = await whmcsService.testConnection();
      await refreshWhmcsLogs();
      alert(res.message);
    } catch (err: any) {
      await refreshWhmcsLogs();
      const msg = err.response?.data?.message || err.message;
      alert("Handshake Failed: " + msg);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdmins();
    }
  }, [isAdmin]);

  const loadAdmins = async () => {
    const list = await dataService.getAdmins();
    setAdmins(list);
  };

  // Process all queued changes to Firestore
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

      // 3. Sync Plans (Add New or Update Existing)
      const updatedPlans = [...localData.plans];
      for (let i = 0; i < updatedPlans.length; i++) {
        const plan = updatedPlans[i];
        if (plan.id.startsWith('TEMP_')) {
          // New Plan
          const { id: _, ...planData } = plan; 
          const realId = await dataService.addPlan(planData);
          if (realId) updatedPlans[i] = { ...plan, id: realId };
        } else {
          // Existing Plan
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

      // Finalize: Update local and global state with real IDs
      const finalData = { 
        ...localData, 
        plans: updatedPlans, 
        testimonials: updatedTestimonials 
      };
      
      setLocalData(finalData);
      setData(finalData);
      setPendingDeletes({ plans: [], testimonials: [], admins: [] });
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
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
      name: 'New Plan',
      price: '0.00',
      price_inr: '0',
      price_eur: '0.00',
      badge: '',
      category: localData.categories[0] || '',
      location: localData.locations[0] || '',
      node: localData.nodes[0] || '',
      desc: 'Description here',
      features: ['New Feature']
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
      <div className="fixed inset-0 z-[1000] bg-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full p-10 bg-card border border-foreground/10 rounded-3xl shadow-2xl text-center">
          <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-accent/20">
            <Lock className="text-accent" size={32} />
          </div>
          <h2 className="text-3xl font-display tracking-tight text-foreground mb-4">Secure Access</h2>
          <p className="text-foreground-muted mb-8 font-light leading-relaxed">
            Authentication required to access global node infrastructure control.
          </p>
          <button 
            onClick={() => authService.loginWithGoogle()}
            className="w-full py-4 bg-accent text-inv font-bold rounded-xl flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-accent/20"
          >
            <Chrome size={20} />
            Continue with Admin ID
          </button>
          <button onClick={onClose} className="mt-6 text-foreground-dim text-xs uppercase tracking-widest font-bold hover:text-foreground transition-colors">
            Return to Front
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-[1000] bg-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full p-10 bg-card border border-red-500/10 rounded-3xl shadow-2xl text-center">
          <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-red-500/20">
            <ShieldAlert className="text-red-500" size={32} />
          </div>
          <h2 className="text-3xl font-display tracking-tight text-foreground mb-4">Access Restricted</h2>
          <div className="bg-foreground/5 rounded-xl p-4 mb-8 text-left border border-foreground/10">
            <p className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mb-1">User ID</p>
            <p className="text-xs text-foreground font-mono break-all">{user.uid}</p>
            <p className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mt-4 mb-1">Email</p>
            <p className="text-xs text-foreground truncate">{user.email}</p>
          </div>
          <p className="text-foreground-muted mb-8 text-sm font-light leading-relaxed">
            Your account does not have administrative privileges. Add the User ID above to your <code className="text-accent">admins</code> collection in the Firebase console to gain access.
          </p>
          <button 
            onClick={() => authService.logout()}
            className="w-full py-4 bg-foreground/5 border border-foreground/10 text-foreground font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-foreground/10 transition-all"
          >
            Switch Account
          </button>
          <button onClick={onClose} className="mt-6 text-foreground-dim text-xs uppercase tracking-widest font-bold hover:text-foreground transition-colors">
            Return to Front
          </button>
        </div>
      </div>
    );
  }

  const sidebarGroups = [
    {
      title: 'General',
      items: [
        { id: 'dashboard', label: 'Overview', icon: Layout },
        { id: 'settings', label: 'Site Configuration', icon: SettingsIcon },
        { id: 'appearance', label: 'Visual Design', icon: Palette },
      ]
    },
    {
      title: 'Infrastructure',
      items: [
        { id: 'plans', label: 'Hosting Plans', icon: Package },
        { id: 'whmcs', label: 'WHMCS Bridge', icon: LinkIcon },
        { id: 'categories', label: 'Categories', icon: ListIcon },
        { id: 'locations', label: 'Datacenters', icon: Globe },
        { id: 'nodes', label: 'Node Specs', icon: Cpu },
      ]
    },
    {
      title: 'Content & Legal',
      items: [
        { id: 'about', label: 'About Us', icon: Users },
        { id: 'infrastructure', label: 'Specs Page', icon: Database },
        { id: 'policies', label: 'Policy Center', icon: FileText },
        { id: 'tos_legal', label: 'Security & Legal', icon: Shield },
      ]
    },
    {
      title: 'Clients & Access',
      items: [
        { id: 'testimonials', label: 'Client Reviews', icon: MessageSquare },
        { id: 'feedback', label: 'Support Feed', icon: MessageSquare },
        { id: 'admins', label: 'System Admins', icon: Fingerprint },
        { id: 'users', label: 'WHMCS Users', icon: Users },
        { id: 'orders', label: 'WHMCS Orders', icon: ListIcon },
        { id: 'invoices', label: 'WHMCS Invoices', icon: FileText },
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-[1000] bg-bg flex overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-bg-alt border-r border-foreground/5 flex flex-col pt-8">
        <div className="px-8 mb-12">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
               <Shield className="text-inv" size={18} />
            </div>
            <h2 className="text-xl font-display tracking-widest text-foreground uppercase">HECTOR_OS</h2>
          </div>
          <p className="text-[10px] text-foreground-dim uppercase font-mono tracking-[0.2em] pl-11">Control Station 4.0</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 space-y-8 pb-10">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              <h3 className="px-4 text-[10px] uppercase tracking-[0.3em] font-bold text-foreground-dim mb-3">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      activeTab === item.id 
                        ? 'bg-accent text-inv shadow-lg shadow-accent/20' 
                        : 'text-foreground-muted hover:bg-foreground/5 hover:text-foreground'
                    }`}
                  >
                    <item.icon size={16} />
                    {item.label}
                    {activeTab === item.id && <ChevronRight size={12} className="ml-auto" />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-foreground/5">
          <div className="px-4 py-3 mb-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-[10px] font-bold text-accent border border-accent/20">
              {user.email?.[0].toUpperCase()}
            </div>
            <div className="min-w-0">
               <p className="text-[10px] text-foreground font-bold truncate">{user.email}</p>
               <p className="text-[8px] text-foreground-dim uppercase tracking-widest">Admin Role</p>
            </div>
          </div>
          <button 
            onClick={() => authService.logout()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut size={18} />
            Command Log Off
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-bg">
        <header className="h-16 border-b border-foreground/5 flex items-center justify-between px-10 bg-bg-alt">
          <div className="flex items-center gap-4">
             <h3 className="text-sm font-bold text-foreground uppercase tracking-widest">
              {sidebarGroups.flatMap(g => g.items).find(i => i.id === activeTab)?.label}
            </h3>
            {isSaved && (
              <motion.span 
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded border border-green-500/30 uppercase font-mono"
              >
                Sync Complete
              </motion.span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={save}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-inv rounded-lg text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {isSaving ? (
                <div className="w-3 h-3 border-2 border-inv border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save size={14} />
              )}
              {isSaving ? 'SYNCING...' : 'SAVE CHANGES'}
            </button>
            <button onClick={onClose} className="p-2 text-foreground-muted hover:text-foreground">
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10">
          <AnimatePresence mode="wait">
            {activeTab === 'users' && (
              <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-widest">WHMCS Managed Users</h4>
                <div className="bg-card border border-foreground/5 rounded-2xl p-6">
                  {isLoadingAdminData ? <p>Loading...</p> : (
                    <table className="w-full text-left text-xs">
                       <thead><tr className="text-foreground-dim uppercase"><th>ID</th><th>Name</th><th>Email</th><th>Status</th></tr></thead>
                       <tbody>{users.map(u => <tr key={u.id}><td>{u.id}</td><td>{u.firstname} {u.lastname}</td><td>{u.email}</td><td>{u.status}</td></tr>)}</tbody>
                    </table>
                  )}
                </div>
              </motion.div>
            )}                
            {activeTab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-widest">WHMCS Orders</h4>
                <div className="bg-card border border-foreground/5 rounded-2xl p-6">
                  {isLoadingAdminData ? <p>Loading...</p> : (
                    <table className="w-full text-left text-xs">
                       <thead><tr className="text-foreground-dim uppercase"><th>ID</th><th>Client</th><th>Amount</th><th>Status</th></tr></thead>
                       <tbody>{orders.map(o => <tr key={o.id}><td>{o.id}</td><td>{o.userid}</td><td>{o.amount}</td><td>{o.status}</td></tr>)}</tbody>
                    </table>
                  )}
                </div>
              </motion.div>
            )}
            {activeTab === 'invoices' && (
              <motion.div key="invoices" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-widest">WHMCS Invoices</h4>
                <div className="bg-card border border-foreground/5 rounded-2xl p-6">
                  {isLoadingAdminData ? <p>Loading...</p> : (
                     <table className="w-full text-left text-xs">
                       <thead><tr className="text-foreground-dim uppercase"><th>ID</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                       <tbody>{invoices.map(i => <tr key={i.id}><td>{i.id}</td><td>{i.date}</td><td>{i.total}</td><td>{i.status}</td></tr>)}</tbody>
                    </table>
                  )}
                </div>
              </motion.div>
            )}
            
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Active Plans', value: localData.plans.length, icon: Package, color: 'text-blue-400' },
                    { label: 'Testimonials', value: localData.testimonials.length, icon: Users, color: 'text-purple-400' },
                    { label: 'Total Feedback', value: localData.feedbacks.length, icon: MessageSquare, color: 'text-green-400' },
                    { label: 'Security Status', value: 'High', icon: Shield, color: 'text-accent' },
                  ].map((stat, i) => (
                    <div key={i} className="p-6 bg-card border border-foreground/5 rounded-2xl">
                      <stat.icon className={`${stat.color} mb-4`} size={24} />
                      <div className="text-2xl font-display text-foreground">{stat.value}</div>
                      <div className="text-xs text-foreground-dim uppercase tracking-wider">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-accent/5 border border-accent/20 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8">
                   <div className="max-w-xl">
                      <h4 className="text-xl font-display text-foreground mb-2 flex items-center gap-3">
                         <Database className="text-accent" /> Cloud Initialization
                      </h4>
                      <p className="text-foreground-muted text-sm font-light">
                         If this is your first time setting up, push your local default plans and policies to the cloud database. This will make them active for all users.
                      </p>
                   </div>
                   <button 
                      onClick={seedDatabase}
                      disabled={isSeeding}
                      className="px-8 py-4 bg-accent text-inv font-bold rounded-xl flex items-center gap-3 hover:opacity-90 transition-all disabled:opacity-50"
                   >
                      {isSeeding ? <div className="w-4 h-4 border-2 border-inv border-t-transparent rounded-full animate-spin" /> : <Database size={18} />}
                      {isSeeding ? 'INITIALIZING...' : 'PUSH DEFAULTS TO CLOUD'}
                   </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl space-y-8"
              >
                <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                  <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Identity</h4>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mb-2 block">Site Name</label>
                      <input 
                        type="text" 
                        value={localData.settings.site_name}
                        onChange={(e) => updateSettings('site_name', e.target.value)}
                        className="w-full bg-bg border border-foreground/10 rounded-lg p-3 text-sm focus:border-accent outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mb-2 block">Site Tagline</label>
                      <input 
                        type="text" 
                        value={localData.settings.tagline}
                        onChange={(e) => updateSettings('tagline', e.target.value)}
                        className="w-full bg-bg border border-foreground/10 rounded-lg p-3 text-sm focus:border-accent outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                  <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Order Configuration</h4>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mb-2 block">WhatsApp Number (e.g. 447123456789)</label>
                      <input 
                        type="text" 
                        value={localData.settings.whatsapp_number}
                        onChange={(e) => updateSettings('whatsapp_number', e.target.value)}
                        className="w-full bg-bg border border-foreground/10 rounded-lg p-3 text-sm focus:border-accent outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'plans' && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">Active Plans</h4>
                  <button 
                    onClick={addPlan}
                    className="flex items-center gap-2 px-4 py-2 bg-foreground/5 border border-foreground/10 rounded-lg text-xs font-bold hover:bg-foreground/10"
                  >
                    <Plus size={14} />
                    Add Plan
                  </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {localData.plans.map((plan) => (
                    <div key={plan.id} className="bg-card border border-foreground/5 p-6 rounded-2xl group">
                      <div className="flex justify-between items-start mb-6">
                         <div className="flex-1 grid grid-cols-2 gap-4">
                            <div>
                               <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">Plan Name</label>
                               <input 
                                  type="text"
                                  value={plan.name}
                                  onChange={e => updatePlan(plan.id, { name: e.target.value })}
                                  className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                               />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                               <div>
                                  <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">USD</label>
                                  <input 
                                     type="text"
                                     value={plan.price}
                                     onChange={e => updatePlan(plan.id, { price: e.target.value })}
                                     className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                                  />
                               </div>
                               <div>
                                  <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">INR</label>
                                  <input 
                                     type="text"
                                     value={plan.price_inr}
                                     onChange={e => updatePlan(plan.id, { price_inr: e.target.value })}
                                     className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                                  />
                               </div>
                               <div>
                                  <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">EUR</label>
                                  <input 
                                     type="text"
                                     value={plan.price_eur}
                                     onChange={e => updatePlan(plan.id, { price_eur: e.target.value })}
                                     className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                                  />
                               </div>
                            </div>
                         </div>
                         <button 
                            onClick={() => removePlan(plan.id)}
                            className="p-2 text-foreground-dim hover:text-red-400 transition-colors"
                          >
                           <Trash2 size={16} />
                         </button>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-6">
                         <div>
                            <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">Category</label>
                            <select 
                               value={plan.category}
                               onChange={e => updatePlan(plan.id, { category: e.target.value })}
                               className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                            >
                               {localData.categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                         </div>
                         <div>
                            <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">Location</label>
                            <select 
                               value={plan.location}
                               onChange={e => updatePlan(plan.id, { location: e.target.value })}
                               className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                            >
                               {localData.locations.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                         </div>
                         <div>
                            <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">Node/CPU</label>
                            <select 
                               value={plan.node}
                               onChange={e => updatePlan(plan.id, { node: e.target.value })}
                               className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                            >
                               {localData.nodes.map(n => <option key={n} value={n}>{n}</option>)}
                            </select>
                         </div>
                      </div>

                      <div className="mb-6">
                         <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">Badge (e.g. Popular)</label>
                         <input 
                            type="text"
                            value={plan.badge}
                            onChange={e => updatePlan(plan.id, { badge: e.target.value })}
                            className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs"
                         />
                      </div>
                      <div>
                         <label className="text-[9px] text-foreground-dim uppercase font-bold mb-1 block">Features (one per line)</label>
                         <textarea 
                            value={plan.features.join('\n')}
                            onChange={e => updatePlan(plan.id, { features: e.target.value.split('\n') })}
                            className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs h-32"
                         />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'locations' && (
              <motion.div
                key="locations"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-8">
                       <div>
                          <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">Global Datacenters</h4>
                          <p className="text-[10px] text-foreground-dim uppercase tracking-widest mt-1">Available for deployment</p>
                       </div>
                       <button 
                          onClick={() => setLocalData({ ...localData, locations: [...localData.locations, ''] })}
                          className="flex items-center gap-2 px-4 py-2 bg-accent text-inv rounded-lg text-xs font-bold"
                       >
                          <Plus size={14} /> Add Region
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {localData.locations.map((loc, i) => (
                          <div key={i} className="flex items-center gap-3 p-4 bg-bg border border-foreground/5 rounded-2xl group hover:border-accent/40 transition-all">
                             <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center text-accent">
                                <Globe size={18} />
                             </div>
                             <input 
                                type="text"
                                value={loc}
                                placeholder="Region Name"
                                onChange={e => {
                                   const newLocs = [...localData.locations];
                                   newLocs[i] = e.target.value;
                                   setLocalData({ ...localData, locations: newLocs });
                                }}
                                className="flex-1 bg-transparent border-none p-0 text-sm focus:ring-0 outline-none font-bold"
                             />
                             <button 
                                onClick={() => setLocalData({ ...localData, locations: localData.locations.filter((_, idx) => idx !== i) })}
                                className="p-2 text-foreground-dim hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {activeTab === 'nodes' && (
              <motion.div
                key="nodes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-8">
                       <div>
                          <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">Hardware Specifications</h4>
                          <p className="text-[10px] text-foreground-dim uppercase tracking-widest mt-1">CPU & Compute configurations</p>
                       </div>
                       <button 
                          onClick={() => setLocalData({ ...localData, nodes: [...localData.nodes, ''] })}
                          className="flex items-center gap-2 px-4 py-2 bg-accent text-inv rounded-lg text-xs font-bold"
                       >
                          <Plus size={14} /> Add Spec
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {localData.nodes.map((node, i) => (
                          <div key={i} className="flex items-center gap-3 p-4 bg-bg border border-foreground/5 rounded-2xl group hover:border-accent/40 transition-all">
                             <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center text-accent">
                                <Cpu size={18} />
                             </div>
                             <input 
                                type="text"
                                value={node}
                                placeholder="CPU / Specs"
                                onChange={e => {
                                   const newNodes = [...localData.nodes];
                                   newNodes[i] = e.target.value;
                                   setLocalData({ ...localData, nodes: newNodes });
                                }}
                                className="flex-1 bg-transparent border-none p-0 text-sm focus:ring-0 outline-none font-bold"
                             />
                             <button 
                                onClick={() => setLocalData({ ...localData, nodes: localData.nodes.filter((_, idx) => idx !== i) })}
                                className="p-2 text-foreground-dim hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-8">
                       <div>
                          <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">Plan Classifications</h4>
                          <p className="text-[10px] text-foreground-dim uppercase tracking-widest mt-1">Hosting tiers and groups</p>
                       </div>
                       <button 
                          onClick={() => setLocalData({ ...localData, categories: [...localData.categories, ''] })}
                          className="flex items-center gap-2 px-4 py-2 bg-accent text-inv rounded-lg text-xs font-bold"
                       >
                          <Plus size={14} /> Add Class
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {localData.categories.map((cat, i) => (
                          <div key={i} className="flex items-center gap-3 p-4 bg-bg border border-foreground/5 rounded-2xl group hover:border-accent/40 transition-all">
                             <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center text-accent">
                                <ListIcon size={18} />
                             </div>
                             <input 
                                type="text"
                                value={cat}
                                placeholder="Class Name"
                                onChange={e => {
                                   const newCats = [...localData.categories];
                                   newCats[i] = e.target.value;
                                   setLocalData({ ...localData, categories: newCats });
                                }}
                                className="flex-1 bg-transparent border-none p-0 text-sm focus:ring-0 outline-none font-bold"
                             />
                             <button 
                                onClick={() => setLocalData({ ...localData, categories: localData.categories.filter((_, idx) => idx !== i) })}
                                className="p-2 text-foreground-dim hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {activeTab === 'policies' && (
              <motion.div
                key="policies"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Privacy Policy Statement</h4>
                    <textarea 
                       value={localData.privacy}
                       onChange={e => setLocalData({ ...localData, privacy: e.target.value })}
                       className="w-full bg-bg border border-foreground/10 rounded-lg p-4 text-sm focus:border-accent outline-none h-48 font-light"
                    />
                 </div>

                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Refund Policy Statement</h4>
                    <textarea 
                       value={localData.refund}
                       onChange={e => setLocalData({ ...localData, refund: e.target.value })}
                       className="w-full bg-bg border border-foreground/10 rounded-lg p-4 text-sm focus:border-accent outline-none h-48 font-light"
                    />
                 </div>
              </motion.div>
            )}

             {activeTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">About Us Content</h4>
                    <textarea 
                       value={localData.about}
                       onChange={e => setLocalData({ ...localData, about: e.target.value })}
                       className="w-full bg-bg border border-foreground/10 rounded-lg p-4 text-sm focus:border-accent outline-none h-96 font-light"
                    />
                 </div>
              </motion.div>
            )}

            {activeTab === 'infrastructure' && (
              <motion.div
                key="infrastructure"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Infrastructure Details</h4>
                    <textarea 
                       value={localData.infrastructure}
                       onChange={e => setLocalData({ ...localData, infrastructure: e.target.value })}
                       className="w-full bg-bg border border-foreground/10 rounded-lg p-4 text-sm focus:border-accent outline-none h-96 font-light"
                    />
                 </div>
              </motion.div>
            )}

            {activeTab === 'tos_legal' && (
              <motion.div
                key="tos_legal"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Terms of Service</h4>
                    <textarea 
                       value={localData.tos}
                       onChange={e => setLocalData({ ...localData, tos: e.target.value })}
                       className="w-full bg-bg border border-foreground/10 rounded-lg p-4 text-sm focus:border-accent outline-none h-48 font-light"
                    />
                 </div>
                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Legal Notices</h4>
                    <textarea 
                       value={localData.legal}
                       onChange={e => setLocalData({ ...localData, legal: e.target.value })}
                       className="w-full bg-bg border border-foreground/10 rounded-lg p-4 text-sm focus:border-accent outline-none h-48 font-light"
                    />
                 </div>
              </motion.div>
            )}

            {activeTab === 'testimonials' && (
              <motion.div
                key="testimonials"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">Customer Testimonials</h4>
                  <button 
                    onClick={() => {
                       const newT: Testimonial = { 
                          id: `TEMP_${Date.now()}`,
                          name: 'New Client', 
                          logo: '👤', 
                          server: 'Starter Plan', 
                          note: 'Everything is great!' 
                       };
                       setLocalData({ ...localData, testimonials: [...localData.testimonials, newT] });
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-foreground/5 border border-foreground/10 rounded-lg text-xs font-bold hover:bg-foreground/10"
                  >
                    <Plus size={14} />
                    Add Testimonial
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {localData.testimonials.map((t) => (
                    <div key={t.id} className="bg-card border border-foreground/5 p-6 rounded-2xl group">
                       <div className="flex justify-between mb-4">
                          <input 
                             type="text"
                             value={t.name}
                             onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, name: e.target.value } : item) })}
                             className="bg-transparent border-b border-foreground/10 text-foreground font-bold outline-none focus:border-accent"
                          />
                          <button 
                             onClick={() => {
                                if (!t.id.startsWith('TEMP_')) {
                                   setPendingDeletes(prev => ({ ...prev, testimonials: [...prev.testimonials, t.id] }));
                                }
                                setLocalData({ ...localData, testimonials: localData.testimonials.filter(item => item.id !== t.id) });
                             }}
                             className="p-1 text-foreground-dim hover:text-red-400"
                          >
                             <Trash2 size={14} />
                          </button>
                       </div>
                       <textarea 
                          value={t.note}
                          onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, note: e.target.value } : item) })}
                          className="w-full bg-bg border border-foreground/10 rounded p-2 text-xs h-24 mb-4"
                       />
                       <div className="flex gap-4">
                          <input 
                             type="text"
                             placeholder="Logo (emoji)"
                             value={t.logo}
                             onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, logo: e.target.value } : item) })}
                             className="w-16 bg-bg border border-foreground/10 rounded p-2 text-xs"
                          />
                          <input 
                             type="text"
                             placeholder="Plan Name"
                             value={t.server}
                             onChange={e => setLocalData({ ...localData, testimonials: localData.testimonials.map(item => item.id === t.id ? { ...item, server: e.target.value } : item) })}
                             className="flex-1 bg-bg border border-foreground/10 rounded p-2 text-xs"
                          />
                       </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'appearance' && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl space-y-8"
              >
                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-foreground mb-6 uppercase tracking-wider flex items-center gap-2">
                       <Palette size={14} className="text-accent" /> Base Colors
                    </h4>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                       {COLORS.map(c => (
                          <button 
                             key={c.id}
                             onClick={() => updateSettings('color', c.id)}
                             className={`group flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                                localData.settings.color === c.id ? 'border-accent bg-accent/5' : 'border-foreground/5 hover:border-foreground/20'
                             }`}
                          >
                             <div 
                                className="w-8 h-8 rounded-full border border-foreground/10 shadow-lg"
                                style={{ backgroundColor: c.hex }}
                             />
                             <span className="text-[9px] uppercase font-bold text-foreground-muted">{c.label}</span>
                          </button>
                       ))}
                    </div>
                 </div>

                 <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                    <h4 className="text-xs font-bold text-foreground mb-6 uppercase tracking-wider flex items-center gap-2">
                       <Type size={14} className="text-accent" /> Global Typography
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                       {FONTS.map(f => (
                          <button 
                             key={f.id}
                             onClick={() => updateSettings('font', f.id)}
                             className={`flex flex-col items-center gap-2 p-6 rounded-xl border transition-all ${
                                localData.settings.font === f.id ? 'border-accent bg-accent/5' : 'border-foreground/5 hover:border-foreground/20'
                             }`}
                          >
                             <span className={`text-2xl mb-1 ${f.id === 'bebas' ? 'font-display' : 'font-acc'}`}>HECTOR</span>
                             <span className="text-[10px] uppercase font-bold text-foreground-muted">{f.name}</span>
                          </button>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}
            {activeTab === 'feedback' && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">Incoming Feedback</h4>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-foreground-dim uppercase">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Live Transmission
                  </div>
                </div>

                <div className="space-y-4">
                  {localData.feedbacks.length === 0 ? (
                    <div className="p-20 bg-card border border-dashed border-foreground/10 rounded-3xl text-center">
                      <p className="text-foreground-dim text-sm">No feedback transmissions detected yet.</p>
                    </div>
                  ) : (
                    localData.feedbacks.map((fb) => (
                      <div key={fb.id} className="bg-card border border-foreground/5 p-6 rounded-2xl flex gap-6">
                        <div className="w-12 h-12 rounded-xl bg-foreground/5 flex items-center justify-center text-accent text-lg font-bold">
                          {fb.rating}★
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-2">
                             <h4 className="font-bold text-foreground">{fb.name || 'Anonymous Operating Node'}</h4>
                             <span className="text-[10px] font-mono text-foreground-dim">{fb.time}</span>
                          </div>
                          <p className="text-sm text-foreground-muted font-light leading-relaxed">
                            "{fb.msg}"
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'whmcs' && (
              <motion.div
                key="whmcs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8 pb-20"
              >
                <div className="bg-accent/5 border border-accent/10 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="max-w-xl">
                    <h4 className="text-xl font-display text-foreground mb-2 flex items-center gap-3">
                      <Layers className="text-accent" /> WHMCS Synchronization
                    </h4>
                    <p className="text-foreground-muted text-sm font-light leading-relaxed">
                      Sync your WHMCS products with the local database. This will fetch all active products from your WHMCS instance and allow you to map them to local hosting plans.
                    </p>
                  </div>
                  <button 
                    onClick={syncWhmcsProducts}
                    disabled={isSaving}
                    className="px-8 py-4 bg-accent text-inv font-bold rounded-xl flex items-center gap-3 hover:opacity-90 transition-all shadow-xl shadow-accent/20"
                  >
                    <RefreshCw size={18} className={isSaving ? 'animate-spin' : ''} />
                    {isSaving ? 'SYNCING...' : 'FETCH WHMCS PRODUCTS'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-card border border-foreground/5 p-8 rounded-[2rem] space-y-6 shadow-sm">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                       <Shield size={14} className="text-accent" /> Interface Status
                    </h4>
                    
                    <p className="text-[10px] text-foreground-dim font-light leading-relaxed mb-4">
                      The application is strictly reading WHMCS credentials from your environment variables (.env or Settings menu).
                    </p>
                    
                    <div className="space-y-4">
                      {[
                        { label: 'API URL', key: 'url' },
                        { label: 'Identifier', key: 'identifier' },
                        { label: 'Secret Key', key: 'secret' }
                      ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between p-4 bg-bg border border-foreground/5 rounded-2xl">
                           <span className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider">{item.label}</span>
                           <div className="flex items-center gap-2">
                              {configStatus ? (
                                <>
                                  <div className={`w-2 h-2 rounded-full ${configStatus[item.key] ? 'bg-green-500' : 'bg-red-500'}`} />
                                  <span className="text-[10px] font-mono text-foreground uppercase">
                                    {configStatus[item.key] ? 'VERIFIED' : 'MISSING'}
                                  </span>
                                </>
                              ) : (
                                <div className="w-12 h-2 bg-foreground/5 rounded animate-pulse" />
                              )}
                           </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3 pt-4 border-t border-foreground/5">
                      <div className="flex items-center justify-between p-3 bg-bg border border-foreground/5 rounded-xl">
                        <span className="text-[9px] font-bold text-foreground-muted uppercase">Active Config Source</span>
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-md bg-foreground/5 text-foreground-dim">
                            ENVIRONMENT
                          </span>
                          <span className="text-[8px] text-orange-400 font-light italic">Running on secure system vars</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-card border border-foreground/5 p-8 rounded-[2rem] flex flex-col space-y-6">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                       <RefreshCw size={14} className="text-accent" /> Diagnostic Tools
                    </h4>
                    
                    <p className="text-[10px] text-foreground-dim font-light leading-relaxed mb-4">
                      Verify connection between your hosting infrastructure and billing system.
                    </p>

                    <div className="space-y-3 p-4 bg-bg border border-foreground/5 rounded-2xl">
                      <p className="text-[8px] text-foreground-dim uppercase font-bold tracking-widest">Target Endpoint</p>
                      <p className="text-[10px] font-mono text-foreground break-all">{configStatus?.url_display || 'Not Configured'}</p>
                    </div>

                    <div className="flex-1" />

                    <button 
                      onClick={testWhmcsConnection}
                      disabled={isSaving}
                      className="w-full py-4 bg-foreground/5 border border-foreground/10 text-foreground text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl hover:bg-accent hover:text-inv hover:border-accent transition-all"
                    >
                      {isSaving ? 'TESTING...' : 'INITIATE HANDSHAKE'}
                    </button>
                  </div>
                </div>

                <div className="bg-card border border-foreground/5 p-8 rounded-[2rem]">
                  <div className="flex justify-between items-center mb-8">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                      <MessageSquare size={14} className="text-accent" /> System Communication Logs
                    </h4>
                    <button 
                      onClick={refreshWhmcsLogs}
                      className="text-[10px] font-bold text-accent uppercase tracking-widest flex items-center gap-2 hover:underline"
                    >
                      <RefreshCw size={12} className={isRefreshingLogs ? 'animate-spin' : ''} />
                      Refresh Logs
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {whmcsLogs.length === 0 ? (
                      <div className="py-12 text-center bg-bg border border-dashed border-foreground/10 rounded-2xl">
                         <p className="text-xs text-foreground-dim italic">No interaction logs captured yet.</p>
                      </div>
                    ) : (
                      whmcsLogs.map((log) => (
                        <div key={log.id} className={`p-4 border rounded-[1rem] shadow-sm transition-all ${log.status === 'success' ? 'bg-green-500/5 border-green-500/20 hover:border-green-500/40' : 'bg-red-500/5 border-red-500/20 hover:border-red-500/40'}`}>
                           <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                 <span className={`w-2 h-2 rounded-full shadow-sm ${log.status === 'success' ? 'bg-green-500 shadow-green-500/50' : 'bg-red-500 shadow-red-500/50'}`} />
                                 <span className={`text-[10px] font-bold uppercase tracking-widest ${log.status === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{log.action}</span>
                              </div>
                              <span className="text-[9px] font-mono text-foreground-dim">{new Date(log.timestamp).toLocaleTimeString()}</span>
                           </div>
                           <p className={`text-xs font-light mb-3 ${log.status === 'success' ? 'text-green-700/80 dark:text-green-300/80' : 'text-red-700/80 dark:text-red-300/80'}`}>{log.message}</p>
                           {log.status === 'error' && (
                             <pre className="text-[9px] font-mono p-3 bg-red-500/5 text-red-400 border border-red-500/10 rounded-lg overflow-x-auto">
                               {log.response}
                             </pre>
                           )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'admins' && (
              <motion.div
                key="admins"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl space-y-8"
              >
                <div className="bg-accent/5 border border-accent/10 p-8 rounded-3xl flex items-center justify-between gap-8">
                  <div className="max-w-xl">
                    <h4 className="text-xl font-display text-foreground mb-2 flex items-center gap-3">
                      <Shield className="text-accent" /> Infrastructure Access Control
                    </h4>
                    <p className="text-foreground-muted text-sm font-light">
                      Grant administrative privileges to other users by adding their Firebase User ID and Email.
                    </p>
                  </div>
                  <UserPlus className="text-accent opacity-20" size={64} />
                </div>

                <div className="bg-card border border-foreground/5 p-8 rounded-2xl">
                  <h4 className="text-xs font-bold text-foreground mb-8 uppercase tracking-widest flex items-center gap-2">
                    <Plus size={14} className="text-accent" /> Add New Operator
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                    <div>
                      <label className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mb-2 block">Firebase UID</label>
                      <input 
                        type="text" 
                        value={newAdmin.uid}
                        onChange={(e) => setNewAdmin({ ...newAdmin, uid: e.target.value })}
                        placeholder="e.g. xY7z... (from Auth tab)"
                        className="w-full bg-bg border border-foreground/10 rounded-lg p-3 text-sm focus:border-accent outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-foreground-dim uppercase tracking-widest font-bold mb-2 block">Operator Email</label>
                      <div className="flex gap-2">
                        <input 
                          type="email" 
                          value={newAdmin.email}
                          onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                          placeholder="admin@example.com"
                          className="flex-1 bg-bg border border-foreground/10 rounded-lg p-3 text-sm focus:border-accent outline-none"
                        />
                        <button 
                          onClick={async () => {
                            if (!newAdmin.uid || !newAdmin.email) return;
                            await dataService.addAdmin(newAdmin.uid, newAdmin.email);
                            setNewAdmin({ uid: '', email: '' });
                            loadAdmins();
                          }}
                          className="px-6 py-3 bg-accent text-inv font-bold rounded-lg text-xs uppercase tracking-widest hover:opacity-90"
                        >
                          Grant
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-foreground/5 rounded-2xl overflow-hidden">
                  <div className="px-8 py-6 border-b border-foreground/5 bg-bg/50">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-widest">Global Operators</h4>
                  </div>
                  <div className="divide-y divide-foreground/5">
                    {admins.map((adm) => (
                      <div key={adm.uid} className="px-8 py-4 flex items-center justify-between group hover:bg-foreground/5 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent ring-1 ring-accent/20">
                            <Fingerprint size={20} />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-foreground">{adm.email}</div>
                            <div className="text-[10px] text-foreground-dim font-mono uppercase tracking-widest">{adm.uid}</div>
                          </div>
                        </div>
                        {adm.uid !== user.uid && (
                          <button 
                            onClick={async () => {
                              if (!window.confirm(`Revoke access for ${adm.email}?`)) return;
                              await dataService.deleteAdmin(adm.uid);
                              loadAdmins();
                            }}
                            className="p-2 text-foreground-dim hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        {adm.uid === user.uid && (
                          <span className="text-[10px] font-bold text-accent uppercase tracking-widest px-3 py-1 bg-accent/10 rounded-full">Self</span>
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
