import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { AdminPanel } from './components/AdminPanel';
import { AppData, Plan, Feedback, Testimonial } from './types';
import { DEFAULT_DATA } from './constants';
import { dataService } from './services/dataService';
import { authService } from './services/authService';
import { User as FirebaseUser } from 'firebase/auth';
import { db } from './services/firebase';
import { doc, onSnapshot, collection } from 'firebase/firestore';

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ContentPage } from './components/ContentPage';
import { Home } from './pages/Home';
import { PlansPage } from './pages/PlansPage';
import { Footer } from './components/Footer';
import { Portal } from './components/Portal';

export default function App() {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [activeCurrency, setActiveCurrency] = useState<'USD' | 'INR' | 'EUR'>('USD');
  const [feedbackForm, setFeedbackForm] = useState({ name: '', msg: '', rating: 5 });
  const [isLoading, setIsLoading] = useState(true);

  // Auth & Admin Check
  useEffect(() => {
    const unsub = authService.onAuthStateChanged(async (u) => {
      setUser(u);
      if (u) {
        const adminStatus = await authService.isAdmin(u.uid, u.email);
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
    });
    return unsub;
  }, []);

  // Data Sync & Automatic Database Seeding on Data Loss/Empty state
  useEffect(() => {
    let hasCheckedSeed = false;

    const checkAndSeed = async (hasConfigDoc: boolean, planCount: number) => {
      if (hasCheckedSeed) return;
      if (!hasConfigDoc || planCount === 0) {
        hasCheckedSeed = true;
        console.log("Database empty or missing data; seeding default data...");
        await dataService.seedAllDefaultData(DEFAULT_DATA);
      }
    };

    let configDocExists = false;
    let currentPlansCount = -1;

    const unsubSettings = onSnapshot(doc(db, 'config/site'), (snap) => {
      configDocExists = snap.exists();
      if (snap.exists()) {
        const settings = snap.data() as any;
        setData(prev => ({
          ...prev,
          settings: { ...prev.settings, ...(settings.settings || {}) },
          privacy: settings.privacy || prev.privacy,
          refund: settings.refund || prev.refund,
          tos: settings.tos || prev.tos,
          legal: settings.legal || prev.legal,
          infrastructure: settings.infrastructure || prev.infrastructure,
          about: settings.about || prev.about,
          categories: settings.categories || prev.categories,
          locations: settings.locations || prev.locations,
          nodes: settings.nodes || prev.nodes
        }));
      } else {
        checkAndSeed(false, currentPlansCount >= 0 ? currentPlansCount : 0);
      }
    });

    const unsubPlans = onSnapshot(collection(db, 'plans'), (snap) => {
      const plans = snap.docs.map(d => ({ ...d.data(), id: d.id } as Plan));
      currentPlansCount = plans.length;
      if (plans.length > 0) {
        setData(prev => ({ ...prev, plans }));
      } else {
        checkAndSeed(configDocExists, 0);
      }
    });

    const unsubTestimonials = onSnapshot(collection(db, 'testimonials'), (snap) => {
      const testimonials = snap.docs.map(d => ({ ...d.data(), id: d.id } as Testimonial));
      setData(prev => ({ ...prev, testimonials }));
      setIsLoading(false);
    });

    const unsubFeedback = dataService.subscribeFeedbacks((feedbacks) => {
      setData(prev => ({ ...prev, feedbacks }));
    });

    return () => {
      unsubSettings();
      unsubPlans();
      unsubTestimonials();
      unsubFeedback();
    };
  }, []);

  useEffect(() => {
    // Apply themes to document
    document.documentElement.setAttribute('data-theme', data.settings.theme);
    document.documentElement.setAttribute('data-color', data.settings.color);
    document.documentElement.setAttribute('data-font', data.settings.font);
  }, [data.settings]);

  const toggleTheme = () => {
    setData(prev => ({
      ...prev,
      settings: { ...prev.settings, theme: prev.settings.theme === 'dark' ? 'light' : 'dark' }
    }));
  };

  const handleOrder = (plan: Plan) => {
    const phone = data.settings.whatsapp_number.replace(/\D/g, '');
    
    const getPrice = () => {
      if (activeCurrency === 'INR') return { symbol: '₹', value: plan.price_inr || plan.price };
      if (activeCurrency === 'EUR') return { symbol: '€', value: plan.price_eur || plan.price };
      return { symbol: '$', value: plan.price };
    };
    
    const { symbol, value } = getPrice();

    const message = data.settings.whatsapp_message
      .replace('{plan}', plan.name)
      .replace('{price}', value)
      .replace('{currency}', symbol)
      .replace('{features}', plan.features.join(', '))
      + `\n\nConfig:\n📍 Loc: ${plan.location}\n⚙️ Node: ${plan.node}`;
    
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const submitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackForm.msg) return;

    const feedbackData: Omit<Feedback, 'id'> = {
      name: feedbackForm.name || 'Anonymous',
      msg: feedbackForm.msg,
      rating: feedbackForm.rating,
      time: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    await dataService.addFeedback(feedbackData);
    setFeedbackForm({ name: '', msg: '', rating: 5 });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAdminMode) {
    return (
      <AdminPanel 
        data={data} 
        setData={setData} 
        onClose={() => setIsAdminMode(false)} 
        user={user}
        isAdmin={isAdmin}
      />
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar 
          settings={data.settings} 
          toggleTheme={toggleTheme} 
          activeCurrency={activeCurrency}
          setActiveCurrency={setActiveCurrency}
        />
        
        <main>
          <Routes>
            <Route path="/" element={
              <Home 
                data={data}
                feedbackForm={feedbackForm}
                setFeedbackForm={setFeedbackForm}
                submitFeedback={submitFeedback}
              />
            } />
            <Route path="/plans" element={
              <PlansPage 
                data={data}
                activeCurrency={activeCurrency}
                setActiveCurrency={setActiveCurrency}
                handleOrder={handleOrder}
              />
            } />
            <Route path="/about" element={<ContentPage title="About Hector Hosting" content={data.about} />} />
            <Route path="/infrastructure" element={<ContentPage title="Our Infrastructure" content={data.infrastructure} />} />
            <Route path="/privacy" element={<ContentPage title="Privacy Policy" content={data.privacy} />} />
            <Route path="/refund" element={<ContentPage title="Refund Policy" content={data.refund} />} />
            <Route path="/tos" element={<ContentPage title="Terms of Service" content={data.tos} />} />
            <Route path="/legal" element={<ContentPage title="Legal Notices" content={data.legal} />} />
            <Route path="/portal" element={<Portal />} />
          </Routes>
        </main>

        <Footer data={data} setIsAdminMode={setIsAdminMode} />
      </div>
    </BrowserRouter>
  );
}

