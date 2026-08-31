import axios from 'axios';

export const whmcsService = {
  testConfig: async () => {
    const res = await axios.get('/api/whmcs/config');
    return res.data;
  },

  testConnection: async () => {
    const res = await axios.get('/api/whmcs/test');
    return res.data;
  },

  getLogs: async () => {
    const res = await axios.get('/api/whmcs/logs');
    return res.data;
  },

  getProducts: async () => {
    const res = await axios.get('/api/whmcs/products');
    return res.data;
  },

  getProductOptions: async (pid: number) => {
    const res = await axios.get('/api/whmcs/productoptions', { params: { pid } });
    return res.data;
  },

  login: async (email: string, pass: string) => {
    const res = await axios.post('/api/whmcs/login', { email, password: pass });
    return res.data;
  },

  register: async (formData: any) => {
    const res = await axios.post('/api/whmcs/register', formData);
    return res.data;
  },

  getServices: async (clientid: number) => {
    const res = await axios.get(`/api/whmcs/services?clientid=${clientid}`);
    return res.data;
  },

  getInvoices: async (clientid: number) => {
    const res = await axios.get(`/api/whmcs/invoices?clientid=${clientid}`);
    return res.data;
  },

  getTickets: async (clientid: number) => {
    const res = await axios.get(`/api/whmcs/tickets?clientid=${clientid}`);
    return res.data;
  },

  placeOrder: async (clientid: number, pid: number, options: any = {}) => {
    const res = await axios.post('/api/whmcs/order', { 
      clientid, 
      pid, 
      billingcycle: options.billingcycle || 'monthly', 
      paymentmethod: options.paymentmethod || 'mailin',
      hostname: options.hostname,
      ns1: options.ns1,
      ns2: options.ns2,
      rootpw: options.rootpw,
      configoptions: options.configoptions,
      customfields: options.customfields
    });
    return res.data;
  },

  getPaymentMethods: async () => {
    const res = await axios.get('/api/whmcs/paymentmethods');
    return res.data;
  },

  getClients: async () => {
    const res = await axios.get('/api/whmcs/users');
    return res.data;
  },

  getAllOrders: async () => {
    const res = await axios.get('/api/whmcs/orders');
    return res.data;
  },

  getAllInvoices: async () => {
    const res = await axios.get('/api/whmcs/allinvoices');
    return res.data;
  },

  serviceAction: async (serviceid: number, action: string) => {
    const res = await axios.post('/api/whmcs/service/action', { serviceid, action });
    return res.data;
  }
};
