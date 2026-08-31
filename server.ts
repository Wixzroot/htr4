import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import dotenv from "dotenv";
import fs from "fs";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from "firebase/firestore";
import firebaseConfig from "./firebase-applet-config.json";

dotenv.config();

// Fallback to .env.example if values are missing
try {
  if (fs.existsSync('.env.example')) {
    const exampleConfig = dotenv.parse(fs.readFileSync('.env.example'));
    for (const k in exampleConfig) {
      if (!process.env[k]) {
        process.env[k] = exampleConfig[k];
      }
    }
  }
} catch (e) {
  console.warn("Could not load fallback from .env.example", e);
}

// Initialize Firebase App
const firebaseApp = initializeApp(firebaseConfig);

// Initialize Firestore using the client SDK so it uses the API key and properly routes via security rules
const firestore = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

// Remove the old minimal admin init since we are using client sdk now.

// Test Firestore connection on startup
(async () => {
  try {
    const { doc, getDoc } = await import("firebase/firestore");
    const testDoc = await getDoc(doc(firestore, 'config', 'site'));
    console.log("Initial Firestore connection test:", testDoc.exists() ? "Success (doc found)" : "Success (doc not found)");
  } catch (e: any) {
    console.error("CRITICAL: Initial Firestore connection failed:", e.message);
  }
})();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  
  // Internal Log Persistence
  const addLog = async (action: string, status: 'success' | 'error', message: string, payload: any, response: any) => {
    const logEntry = {
      timestamp: serverTimestamp(),
      action,
      status,
      message,
      payload: JSON.stringify(payload, null, 2),
      response: JSON.stringify(response, null, 2)
    };
    
    try {
      await addDoc(collection(firestore, 'whmcs_logs'), logEntry);
    } catch (e) {
      console.error("Failed to save log to Firestore", e);
    }
  };

  // WHMCS API Helper
  const callWhmcs = async (action: string, params: any = {}) => {
    let whmcsUrl = process.env.WHMCS_URL;
    const identifier = process.env.WHMCS_API_IDENTIFIER;
    const secret = process.env.WHMCS_API_SECRET;

    if (!whmcsUrl || !identifier || !secret) {
      const msg = "WHMCS configuration missing in environment variables (URL, Identifier, or Secret).";
      addLog(action, 'error', msg, params, {});
      throw new Error(msg);
    }

    // Auto-fix URL if only the base domain was provided
    if (!whmcsUrl.endsWith('api.php')) {
      whmcsUrl = whmcsUrl.replace(/\/$/, '') + '/includes/api.php';
    }

    const payload = new URLSearchParams({
      action,
      identifier,
      secret,
      responsetype: 'json',
      ...params
    });
    console.log("PAYLOAD BEING SENT TO WHMCS:", { ...params });

    try {
      const response = await axios.post(whmcsUrl, payload.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 10000 
      });
      
      const resData = response.data;
      console.log("RESPONSE FROM WHMCS:", JSON.stringify(resData, null, 2));
      if (resData.result === 'success' || resData.result === 'ok') {
        addLog(action, 'success', `Operation ${action} completed successfully`, params, resData);
      } else {
        addLog(action, 'error', resData.message || `WHMCS error during ${action}`, params, resData);
      }
      return resData;
    } catch (error: any) {
      const errorMsg = error.response ? `Server responded with ${error.response.status}` : error.message;
      addLog(action, 'error', `Network/API Error: ${errorMsg}`, params, error.response?.data || {});
      throw new Error(errorMsg);
    }
  };

  // --- API ROUTES ---

  // Get Logs
  app.get("/api/whmcs/logs", async (req, res) => {
    try {
      const q = query(collection(firestore, 'whmcs_logs'), orderBy('timestamp', 'desc'), limit(50));
      const snapshot = await getDocs(q);
      
      const logs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate?.()?.toISOString() || new Date().toISOString()
      }));
      res.json(logs);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Check WHMCS Configuration Status (Environment only)
  app.get("/api/whmcs/config", (req, res) => {
    res.json({
      url: !!process.env.WHMCS_URL,
      identifier: !!process.env.WHMCS_API_IDENTIFIER,
      secret: !!process.env.WHMCS_API_SECRET,
      source: 'environment',
      url_display: process.env.WHMCS_URL ? (process.env.WHMCS_URL.length > 25 ? process.env.WHMCS_URL.substring(0, 25) + '...' : process.env.WHMCS_URL) : 'Missing'
    });
  });

  // Test WHMCS Connection
  app.get("/api/whmcs/test", async (req, res) => {
    try {
      const data = await callWhmcs('GetConfigurationValue', { setting: 'CompanyName' });
      if (data.result === 'success') {
        res.json({ success: true, message: `Connected to ${data.value || 'WHMCS'} successfully!` });
      } else {
        res.status(400).json({ success: false, message: data.message || 'Unknown WHMCS error' });
      }
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  app.post("/api/whmcs/register", async (req, res) => {
    try {
      const payload = {
        ...req.body,
        password2: req.body.password
      };
      const data = await callWhmcs('AddClient', payload);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/whmcs/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const data = await callWhmcs('ValidateLogin', { email, password, password2: password });
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get Products
  app.get("/api/whmcs/products", async (req, res) => {
    try {
      const data = await callWhmcs('GetProducts', {});
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // Get Invoices
  app.get("/api/whmcs/invoices", async (req, res) => {
    const { clientid } = req.query;
    try {
      const data = await callWhmcs('GetInvoices', { userid: clientid, limitnum: 50 });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  // Get Support Tickets
  app.get("/api/whmcs/tickets", async (req, res) => {
    const { clientid } = req.query;
    try {
      const data = await callWhmcs('GetTickets', { clientid });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tickets" });
    }
  });

  // Open Support Ticket
  app.post("/api/whmcs/tickets", async (req, res) => {
    try {
      const data = await callWhmcs('OpenTicket', req.body);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to open ticket" });
    }
  });

  // Get Product Options
  app.get("/api/whmcs/productoptions", async (req, res) => {
    const { pid } = req.query;
    try {
      const data = await callWhmcs('GetProductConfigurableOptions', { productid: pid });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product options" });
    }
  });

  // Get User Services
  app.get("/api/whmcs/services", async (req, res) => {
    const { clientid } = req.query;
    try {
      const data = await callWhmcs('GetClientsProducts', { clientid });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch services" });
    }
  });

  // Get Payment Methods
  app.get("/api/whmcs/paymentmethods", async (req, res) => {
    try {
      const data = await callWhmcs('GetPaymentMethods', {});
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payment methods" });
    }
  });

  // Get Clients (Admin)
  app.get("/api/whmcs/users", async (req, res) => {
    try {
      const data = await callWhmcs('GetClients', { limitnum: 50 });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  // Get Orders (Admin)
  app.get("/api/whmcs/orders", async (req, res) => {
    try {
      const data = await callWhmcs('GetOrders', { limitnum: 50 });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Get Invoices (Admin)
  app.get("/api/whmcs/allinvoices", async (req, res) => {
    try {
      const data = await callWhmcs('GetInvoices', { limitnum: 50 });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  // Create Order
  app.post("/api/whmcs/order", async (req, res) => {
    const { 
      clientid, 
      pid, 
      domain, 
      billingcycle, 
      paymentmethod,
      hostname,
      ns1,
      ns2,
      rootpw,
      configoptions,
      customfields
    } = req.body;

    try {
      const data = await callWhmcs('AddOrder', {
        clientid,
        pid,
        domain,
        billingcycle: billingcycle || 'monthly',
        paymentmethod: paymentmethod || 'mailin', // Default changed based on user error
        hostname,
        ns1,
        ns2,
        rootpw,
        configoptions: typeof configoptions === 'object' ? Buffer.from(JSON.stringify(configoptions)).toString('base64') : configoptions,
        customfields: typeof customfields === 'object' ? Buffer.from(JSON.stringify(customfields)).toString('base64') : customfields,
      });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Order placement failed" });
    }
  });

  // Service Actions
  app.post("/api/whmcs/service/action", async (req, res) => {
    const { serviceid, action } = req.body;
    try {
      // Common WHMCS API pattern for module actions
      const data = await callWhmcs('ModuleExecute', { serviceid, moduleaction: action });
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Service action failed" });
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
