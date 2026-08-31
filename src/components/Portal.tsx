import React, { useState, useEffect } from 'react';
import { whmcsService } from '../services/whmcsService';
import { 
  Lock, Mail, Package, HardDrive, 
  LogOut, ArrowRight, ShieldCheck, CreditCard, Clock,
  FileText, MessageSquare, Plus, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type PortalTab = 'services' | 'invoices' | 'tickets' | 'marketplace' | 'logs';
type AuthMode = 'login' | 'register';

export const Portal: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [portalTab, setPortalTab] = useState<PortalTab>('services');
  const [client, setClient] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [orderModal, setOrderModal] = useState<{ show: boolean, product: any }>({ show: false, product: null });
  const [orderForm, setOrderForm] = useState({
    hostname: '',
    ns1: 'ns1.example.com',
    ns2: 'ns2.example.com',
    rootpw: '',
    paymentmethod: 'mailin',
    billingcycle: 'monthly'
  });
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    firstname: '',
    lastname: '',
    companyname: '',
    email: '',
    password: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    postcode: '',
    country: 'US',
    phonenumber: ''
  });

  useEffect(() => {
    if (isLoggedIn && client) {
      loadDashboardData(client.userid);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || !client) return;
    
    switch (portalTab) {
      case 'services':
        loadServices(client.userid);
        break;
      case 'invoices':
        loadInvoices(client.userid);
        break;
      case 'tickets':
        loadTickets(client.userid);
        break;
      case 'marketplace':
        loadProducts();
        break;
      case 'logs':
        loadLogs();
        break;
    }
  }, [portalTab, isLoggedIn]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await whmcsService.login(loginForm.email, loginForm.password);
      if (data.result === 'success') {
        setClient(data);
        setIsLoggedIn(true);
        loadDashboardData(data.userid);
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (err: any) {
      const serverError = err.response?.data?.error || err.message;
      setError(`Login error: ${serverError}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await whmcsService.register(registerForm);
      if (data.result === 'success') {
        alert("Account created successfully! You can now login.");
        setAuthMode('login');
        setLoginForm({ email: registerForm.email, password: registerForm.password });
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch (err: any) {
      const serverError = err.response?.data?.error || err.message;
      setError(`Registration error: ${serverError}`);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    try {
      const logs = await whmcsService.getLogs();
      setLogs(logs);
    } catch (e) {
      console.error("Failed to load logs", e);
    }
  };

  const loadProducts = async () => {
    try {
      const prodData = await whmcsService.getProducts();
      if (prodData.result === 'success') {
        const productsList = prodData.products?.product || prodData.products || [];
        setProducts(Array.isArray(productsList) ? productsList : [productsList]);
      }
    } catch (err) {
      console.error("MARKETPLACE: Error loading products", err);
    }
  };

  const loadServices = async (userId: number) => {
    try {
      const svcData = await whmcsService.getServices(userId);
      if (svcData.result === 'success') setServices(svcData.products.product || []);
    } catch (err) {
      console.error("Error loading services", err);
    }
  };

  const loadInvoices = async (userId: number) => {
    try {
      const invData = await whmcsService.getInvoices(userId);
      if (invData.result === 'success') setInvoices(invData.invoices.invoice || []);
    } catch (err) {
      console.error("Error loading invoices", err);
    }
  };

  const loadTickets = async (userId: number) => {
    try {
      const tktData = await whmcsService.getTickets(userId);
      if (tktData.result === 'success') setTickets(tktData.tickets.ticket || []);
    } catch (err) {
      console.error("Error loading tickets", err);
    }
  };

  const loadPaymentMethods = async () => {
    try {
      const data = await whmcsService.getPaymentMethods();
      if (data.result === 'success') {
        const methods = data.paymentmethods?.paymentmethod || [];
        setPaymentMethods(Array.isArray(methods) ? methods : [methods]);
      }
    } catch (e) {
      console.error("Failed to load payment methods", e);
    }
  };

  const loadDashboardData = async (userId: number) => {
    setLoading(true);
    await Promise.all([
      loadLogs(),
      loadServices(userId),
      loadInvoices(userId),
      loadTickets(userId),
      loadPaymentMethods()
    ]);
    setLoading(false);
  };

  const handleServiceAction = async (service: any, action: string) => {
    setLoading(true);
    try {
      const res = await whmcsService.serviceAction(service.id, action);
      if (res.result === 'success') {
        alert(`${action} command executed successfully.`);
        loadDashboardData(client.userid);
      } else {
        alert(`Action failed: ${res.message || 'Unknown error'}`);
      }
    } catch (e: any) {
      alert(`Network error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!orderModal.product || !client) return;
    
    setOrdering(true);
    try {
      const res = await whmcsService.placeOrder(client.userid, orderModal.product.pid, orderForm);
      if (res.result === 'success') {
        alert('Provisioning Initiated! Your deployment is being configured.');
        setOrderModal({ show: false, product: null });
        loadDashboardData(client.userid);
        setPortalTab('invoices');
      } else {
        alert('Command Failed: ' + (res.message || 'Unknown error.'));
      }
    } catch (e: any) {
      alert('Network Error: Failed to transmit order request: ' + e.message);
    } finally {
      setOrdering(false);
    }
  };

  const openOrderModal = async (prod: any) => {
    setLoading(true);
    setOrderModal({ show: true, product: prod });
    setOrderForm({
      hostname: '',
      ns1: 'ns1.example.com',
      ns2: 'ns2.example.com',
      rootpw: '',
      paymentmethod: paymentMethods[0]?.module || 'mailin',
      billingcycle: 'monthly'
    });
    setLoading(false);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setClient(null);
    setServices([]);
    setInvoices([]);
    setTickets([]);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#07060b] text-slate-100 flex items-center justify-center p-6 pt-32 pb-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full bg-[#120e20] border border-purple-900/40 rounded-2xl p-8 md:p-10 shadow-2xl shadow-purple-950/50 transition-all duration-300 ${authMode === 'register' ? 'max-w-2xl' : 'max-w-md'}`}
        >
          <div className="w-14 h-14 bg-purple-950/60 border border-purple-500/30 rounded-xl flex items-center justify-center mb-6 mx-auto text-purple-300 shadow-inner">
             <ShieldCheck size={28} />
          </div>
          
          <h2 className="text-2xl font-bold text-white text-center mb-1 tracking-tight">
            {authMode === 'login' ? 'Client Portal' : 'Create Account'}
          </h2>
          <p className="text-slate-400 text-center text-xs mb-8">
            {authMode === 'login' ? 'Access your hosting infrastructure & services' : 'Join our high-performance cloud network'}
          </p>

          <AnimatePresence mode="wait">
            {authMode === 'login' ? (
              <motion.form 
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleLogin} 
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="email"
                      required
                      value={loginForm.email}
                      onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                      className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-3 pl-10 pr-4 text-sm text-slate-200 focus:border-purple-500 outline-none transition-all placeholder:text-slate-600"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="password"
                      required
                      value={loginForm.password}
                      onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                      className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-3 pl-10 pr-4 text-sm text-slate-200 focus:border-purple-500 outline-none transition-all placeholder:text-slate-600"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {error && <p className="text-red-400 text-xs text-center">{error}</p>}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-900/40 text-xs uppercase tracking-wider mt-2"
                >
                  {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>Sign In <ArrowRight size={16} /></>}
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="register"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleRegister} 
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">First Name</label>
                  <input 
                    type="text" required
                    value={registerForm.firstname}
                    onChange={e => setRegisterForm({...registerForm, firstname: e.target.value})}
                    className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:border-purple-500 outline-none"
                    placeholder="John"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Last Name</label>
                  <input 
                    type="text" required
                    value={registerForm.lastname}
                    onChange={e => setRegisterForm({...registerForm, lastname: e.target.value})}
                    className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:border-purple-500 outline-none"
                    placeholder="Doe"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Email</label>
                  <input 
                    type="email" required
                    value={registerForm.email}
                    onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                    className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:border-purple-500 outline-none"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Password</label>
                  <input 
                    type="password" required
                    value={registerForm.password}
                    onChange={e => setRegisterForm({...registerForm, password: e.target.value})}
                    className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:border-purple-500 outline-none"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Phone</label>
                  <input 
                    type="text" required
                    value={registerForm.phonenumber}
                    onChange={e => setRegisterForm({...registerForm, phonenumber: e.target.value})}
                    className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:border-purple-500 outline-none"
                    placeholder="+1 234 567 890"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Address</label>
                  <input 
                    type="text" required
                    value={registerForm.address1}
                    onChange={e => setRegisterForm({...registerForm, address1: e.target.value})}
                    className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:border-purple-500 outline-none"
                    placeholder="123 Main St"
                  />
                </div>
                
                <div className="md:col-span-2 pt-2">
                  {error && <p className="text-red-400 text-xs mb-3">{error}</p>}
                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-900/40 text-xs uppercase tracking-wider"
                  >
                    {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Register Account'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-400">
              {authMode === 'login' ? (
                <>Don't have an account? <button onClick={() => setAuthMode('register')} className="text-purple-400 hover:underline font-bold ml-1">Register Now</button></>
              ) : (
                <>Already have an account? <button onClick={() => setAuthMode('login')} className="text-purple-400 hover:underline font-bold ml-1">Sign In</button></>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07060b] text-slate-100 pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Client Portal Dashboard</h1>
            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /> Operational
              </span>
              <span>•</span>
              <span>Account ID: <span className="text-white font-bold">{client.userid}</span></span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="hidden md:flex flex-col items-end mr-3">
                <span className="text-xs font-bold text-white">{loginForm.email}</span>
                <span className="text-[10px] text-purple-400 uppercase tracking-wider font-semibold">Client Role</span>
             </div>
             <button 
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#120e20] border border-purple-900/40 text-slate-300 font-bold rounded-lg hover:bg-[#18132b] hover:text-white transition-all text-xs"
             >
              <LogOut size={14} /> Log Out
             </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Navigation Sidebar */}
          <nav className="lg:col-span-3 space-y-2">
            {[
              { id: 'services', label: 'Services & Nodes', icon: HardDrive, count: services.length },
              { id: 'invoices', label: 'Invoices & Billing', icon: CreditCard, count: invoices.filter(i => i.status === 'Unpaid').length },
              { id: 'tickets', label: 'Support Tickets', icon: MessageSquare, count: tickets.filter(t => t.status !== 'Closed').length },
              { id: 'marketplace', label: 'Marketplace Catalog', icon: Package, count: products.length },
              { id: 'logs', label: 'System Logs', icon: FileText, count: 0 },
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => setPortalTab(item.id as PortalTab)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left ${
                  portalTab === item.id 
                    ? 'bg-[#18132b] border-purple-500/70 text-white font-bold shadow-md shadow-purple-950/40' 
                    : 'bg-[#120e20] border-purple-900/40 text-slate-400 hover:border-purple-500/40 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon size={18} className={portalTab === item.id ? 'text-purple-400' : 'text-slate-500'} />
                  <span className="text-xs font-semibold uppercase tracking-wider">{item.label}</span>
                </div>
                {item.count > 0 && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${portalTab === item.id ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <main className="lg:col-span-9 space-y-6">
            <AnimatePresence mode="wait">
              {portalTab === 'services' && (
                <motion.div 
                  key="services" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center">
                     <h2 className="text-xl font-bold text-white">Active Infrastructure</h2>
                     <button onClick={() => setPortalTab('marketplace')} className="text-xs font-bold text-purple-400 hover:underline flex items-center gap-1">
                        Deploy New Node <Plus size={14} />
                     </button>
                  </div>
                  
                  {services.length === 0 ? (
                    <div className="p-16 bg-[#120e20] border border-purple-900/40 rounded-2xl text-center">
                       <HardDrive className="mx-auto text-purple-500/40 mb-4" size={48} />
                       <p className="text-slate-400 text-sm mb-4">No active nodes detected on your account.</p>
                       <button onClick={() => setPortalTab('marketplace')} className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-lg transition-all shadow-md shadow-purple-900/40">
                          Order First Node
                       </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {services.map((svc: any) => (
                        <div key={svc.id} className="bg-[#120e20] border border-purple-900/40 p-6 rounded-xl flex flex-col md:flex-row items-center gap-6 justify-between">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-purple-950/60 border border-purple-500/20 rounded-lg flex items-center justify-center text-purple-300">
                                 <HardDrive size={24} />
                              </div>
                              <div>
                                 <h3 className="text-base font-bold text-white mb-0.5">{svc.name}</h3>
                                 <p className="text-xs font-mono text-slate-400">{svc.domain || 'SYSTEM_NODE'}</p>
                              </div>
                           </div>

                           <div className="flex items-center gap-4">
                              <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                                svc.status === 'Active' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/20' : 'bg-amber-950/60 text-amber-400 border border-amber-500/20'
                              }`}>
                                {svc.status}
                              </span>

                              <div className="flex gap-2">
                                 <button onClick={() => handleServiceAction(svc, 'ModuleRestart')} className="px-3 py-1.5 bg-[#08070d] border border-purple-900/40 rounded text-xs font-bold text-slate-300 hover:border-purple-500/40 hover:text-white">Restart</button>
                                 <button onClick={() => handleServiceAction(svc, 'ModuleStop')} className="px-3 py-1.5 bg-[#08070d] border border-purple-900/40 rounded text-xs font-bold text-slate-300 hover:border-purple-500/40 hover:text-white">Stop</button>
                                 <button onClick={() => handleServiceAction(svc, 'ModuleStart')} className="px-3 py-1.5 bg-[#08070d] border border-purple-900/40 rounded text-xs font-bold text-slate-300 hover:border-purple-500/40 hover:text-white">Start</button>
                              </div>
                           </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {portalTab === 'invoices' && (
                <motion.div 
                  key="invoices" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <h2 className="text-xl font-bold text-white">Invoices & Financial Records</h2>
                  <div className="bg-[#120e20] border border-purple-900/40 rounded-xl overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-[#08070d] text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        <tr>
                          <th className="px-6 py-4">Invoice #</th>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Total Amount</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-900/30 text-xs">
                        {invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-[#18132b] transition-colors">
                            <td className="px-6 py-4 font-mono font-bold text-white">#{inv.invoicenum || inv.id}</td>
                            <td className="px-6 py-4 text-slate-400">{inv.date}</td>
                            <td className="px-6 py-4 font-bold text-white">{inv.total} {inv.currencycode}</td>
                            <td className="px-6 py-4">
                              <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded ${
                                inv.status === 'Paid' ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-500/20' : 'text-red-400 bg-red-950/60 border border-red-500/20'
                              }`}>
                                {inv.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                               <a href={`https://billing.hector.host/viewinvoice.php?id=${inv.id}`} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline flex items-center gap-1 justify-end font-bold">
                                  View <ExternalLink size={14} />
                               </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {portalTab === 'tickets' && (
                <motion.div 
                  key="tickets" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                   <div className="flex justify-between items-center">
                     <h2 className="text-xl font-bold text-white">Support Tickets</h2>
                  </div>

                  <div className="space-y-4">
                    {tickets.length === 0 ? (
                      <div className="p-16 bg-[#120e20] border border-purple-900/40 rounded-2xl text-center">
                         <MessageSquare className="mx-auto text-purple-500/40 mb-4" size={48} />
                         <p className="text-slate-400 text-sm">No support tickets found on record.</p>
                      </div>
                    ) : (
                      tickets.map((tkt) => (
                        <div key={tkt.id} className="bg-[#120e20] border border-purple-900/40 p-6 rounded-xl hover:border-purple-500/50 transition-all">
                           <div className="flex justify-between mb-3">
                              <div className="flex items-center gap-3">
                                 <span className="text-xs font-mono font-bold text-purple-400">#{tkt.tid}</span>
                                 <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                   tkt.status === 'Open' ? 'text-emerald-400 bg-emerald-950/60' : 'text-slate-400 bg-slate-800'
                                 }`}>
                                   {tkt.status}
                                 </span>
                              </div>
                              <span className="text-xs text-slate-500 font-mono">{tkt.lastreply}</span>
                           </div>
                           <h4 className="text-base font-bold text-white mb-2">{tkt.subject}</h4>
                           <p className="text-xs text-slate-400 line-clamp-2">{tkt.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {portalTab === 'marketplace' && (
                <motion.div 
                  key="marketplace" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                   <div>
                     <h2 className="text-xl font-bold text-white">Marketplace Catalog</h2>
                     <p className="text-xs text-slate-400 mt-0.5">Deploy new hosting instances directly to your account</p>
                   </div>

                   {products.length === 0 ? (
                    <div className="p-16 bg-[#120e20] border border-purple-900/40 rounded-2xl text-center">
                       <Package className="mx-auto text-purple-500/40 mb-4" size={48} />
                       <p className="text-slate-400 text-sm">No additional products available for order currently.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {products.map((prod: any) => (
                        <div key={prod.pid} className="bg-[#120e20] border border-purple-900/40 p-6 rounded-xl flex flex-col justify-between hover:border-purple-500/50 transition-all">
                           <div>
                              <h3 className="text-lg font-bold text-white mb-2">{prod.name}</h3>
                              <div 
                                className="text-xs text-slate-400 mb-6 line-clamp-3"
                                dangerouslySetInnerHTML={{ __html: prod.description || 'Enterprise grade infrastructure for high-performance deployments.' }}
                              />
                           </div>

                           <div>
                             <div className="flex items-baseline gap-1 mb-4 pt-4 border-t border-purple-900/30">
                                <span className="text-2xl font-bold font-mono text-white">${prod.pricing?.USD?.monthly || '0.00'}</span>
                                <span className="text-xs text-slate-500 font-mono">/month</span>
                             </div>

                             <button 
                               onClick={() => openOrderModal(prod)}
                               className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-purple-900/40"
                             >
                               Order Instance <ArrowRight size={14} />
                             </button>
                           </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {portalTab === 'logs' && (
                <motion.div 
                  key="logs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                   <div className="flex justify-between items-center">
                     <h2 className="text-xl font-bold text-white">System Activity Logs</h2>
                     <button onClick={loadLogs} className="text-xs font-bold text-purple-400 hover:underline">
                        Refresh
                     </button>
                   </div>

                   <div className="bg-[#120e20] border border-purple-900/40 rounded-xl divide-y divide-purple-900/30 font-mono text-xs">
                    {logs.map((log) => (
                      <div key={log.id} className="p-4">
                        <div className="flex justify-between text-slate-400 mb-1">
                          <span className={log.status === 'success' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>{log.status.toUpperCase()}</span>
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-200">{log.message}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
      
      {/* Order Modal */}
      <AnimatePresence>
        {orderModal.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-[#120e20] border border-purple-900/60 rounded-2xl p-6 md:p-8 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-bold text-white mb-2">Configure Node Order</h3>
              <p className="text-xs text-slate-400 mb-6">{orderModal.product?.name} (${orderModal.product?.pricing?.USD?.monthly || '0.00'}/mo)</p>

              <div className="space-y-4 mb-6">
                 <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Server Hostname</label>
                    <input 
                      type="text" 
                      value={orderForm.hostname}
                      onChange={e => setOrderForm({...orderForm, hostname: e.target.value})}
                      className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg p-3 text-xs text-slate-200 focus:border-purple-500 outline-none"
                      placeholder="server01.yourdomain.com"
                    />
                 </div>
                 <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Root Password</label>
                    <input 
                      type="password" 
                      value={orderForm.rootpw}
                      onChange={e => setOrderForm({...orderForm, rootpw: e.target.value})}
                      className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg p-3 text-xs text-slate-200 focus:border-purple-500 outline-none"
                      placeholder="Secret password"
                    />
                 </div>
                 <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Payment Method</label>
                    <select 
                      value={orderForm.paymentmethod}
                      onChange={e => setOrderForm({...orderForm, paymentmethod: e.target.value})}
                      className="w-full bg-[#08070d] border border-purple-900/40 rounded-lg p-3 text-xs text-slate-200 focus:border-purple-500 outline-none"
                    >
                      {paymentMethods.length > 0 ? (
                        paymentMethods.map(pm => (
                          <option key={pm.module} value={pm.module}>{pm.displayname}</option>
                        ))
                      ) : (
                        <option value="mailin">Standard Invoice</option>
                      )}
                    </select>
                 </div>
              </div>

              <div className="flex gap-3">
                 <button 
                    onClick={handleConfirmOrder}
                    disabled={ordering}
                    className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-md shadow-purple-900/40"
                 >
                    {ordering ? 'Processing...' : 'Confirm & Deploy'}
                 </button>
                 <button 
                    onClick={() => setOrderModal({ show: false, product: null })}
                    className="px-5 py-3 bg-[#08070d] border border-purple-900/40 text-slate-400 font-bold rounded-lg text-xs hover:text-white"
                 >
                    Cancel
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
