import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  BookOpen, 
  MessageSquare, 
  Mail, 
  ExternalLink 
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Why should I choose HectorHosting over other hosting providers?',
    answer: 'HectorHosting delivers unthrottled hardware powered by high-clock AMD Ryzen 9 & EPYC processors, enterprise-grade 10Tbps DDoS mitigation by default, instant automated server setup within seconds, and 24/7 technical support from experienced game server administrators.'
  },
  {
    id: 'faq-2',
    question: 'What if I experience lag on my server?',
    answer: 'Our technical team will analyze your timings, thread allocation, and routing paths to pinpoint bottle-necks. If server hardware or network congestion is ever detected on our end, we automatically migrate your instance to a higher-capacity node with zero downtime.'
  },
  {
    id: 'faq-3',
    question: 'Why don’t you offer “unlimited” RAM or storage?',
    answer: 'We believe in honest, transparent hosting with zero overselling. "Unlimited" marketing claims usually mask strict CPU throttling and hidden inode limits. By allocating dedicated NVMe storage and isolated RAM, your server performance remains 100% consistent and guaranteed.'
  },
  {
    id: 'faq-4',
    question: 'What if someone tries to DDoS my server?',
    answer: 'All HectorHosting plans include permanent, inline 10Tbps DDoS scrubbing protection. Malicious traffic is filtered at the network edge in less than 2 milliseconds, keeping your game server or website online without disconnection or IP blacklisting.'
  },
  {
    id: 'faq-5',
    question: 'If my server goes down, will I receive compensation?',
    answer: 'Yes. We maintain a strict Service Level Agreement (SLA). If an unannounced network or hardware outage drops overall monthly uptime below 99.9%, you receive proportional billing credits applied directly to your account.'
  }
];

interface FaqSectionProps {
  supportEmail?: string;
  discordUrl?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  supportEmail = 'support@hectorhosting.com',
  discordUrl = 'https://discord.gg/hectorhosting'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  const filteredFaqs = DEFAULT_FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleFaq = (id: string) => {
    setOpenFaqId(prev => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-24 bg-[#050409] text-slate-100 relative overflow-hidden border-t border-purple-900/30">
      {/* Background Subtle Grid Accent */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="faq-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#9333ea" strokeWidth="0.5" strokeOpacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#faq-grid)" />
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
            <HelpCircle size={13} className="text-purple-400" />
            <span>FAQ'S</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white uppercase font-sans leading-tight"
          >
            FREQUENTLY ASKED <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-purple-400 to-indigo-300">
              QUESTIONS
            </span>
          </motion.h2>
        </div>

        {/* Main Grid: Left FAQs (8 Cols) & Right Help Box (4 Cols) */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Search + FAQ Accordion */}
          <div className="lg:col-span-8 space-y-4">
            {/* Search Input */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search FAQs..."
                className="w-full bg-[#0a0813] border border-purple-900/40 rounded-xl py-3.5 pl-11 pr-4 text-sm text-slate-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all placeholder:text-slate-500 shadow-inner"
              />
            </div>

            {/* Accordion List */}
            <div className="space-y-3">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <motion.div
                      key={faq.id}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className={`bg-[#0c0916] border transition-all rounded-xl overflow-hidden ${
                        isOpen ? 'border-purple-500/50 bg-[#0e0a1b]' : 'border-purple-900/30 hover:border-purple-800/50'
                      }`}
                    >
                      <button
                        onClick={() => toggleFaq(faq.id)}
                        className="w-full p-5 flex items-center justify-between text-left gap-4"
                      >
                        <span className="font-bold text-sm sm:text-base text-slate-100 leading-snug">
                          {faq.question}
                        </span>
                        <div className={`p-1.5 rounded-lg border bg-[#140f24] text-slate-400 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 border-purple-500/40 text-purple-300' : 'border-purple-900/40'
                        }`}>
                          <ChevronDown size={16} />
                        </div>
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="px-5 pb-5 border-t border-purple-900/30 pt-4"
                          >
                            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-normal">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              ) : (
                <div className="p-8 text-center bg-[#0c0916] border border-purple-900/30 rounded-xl text-slate-400 text-sm">
                  No matching questions found for "{searchQuery}".
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Need More Help? Card */}
          <div className="lg:col-span-4">
            <div className="bg-[#0c0916] border border-purple-900/40 rounded-xl p-6 shadow-xl sticky top-28">
              <h3 className="text-lg font-extrabold text-white tracking-tight mb-2">
                Need More Help?
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed mb-6 font-normal">
                Can't find what you're looking for? Get additional support through our comprehensive resources.
              </p>

              <div className="space-y-3">
                {/* Knowledge Base */}
                <Link
                  to="/about"
                  className="flex items-center justify-between p-3.5 bg-[#120e20] hover:bg-purple-900/20 border border-purple-900/40 hover:border-purple-500/50 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-[#1a142e] border border-purple-800/40 text-purple-300 group-hover:text-purple-200">
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                        Knowledge Base
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Comprehensive documentation
                      </p>
                    </div>
                  </div>
                  <ExternalLink size={15} className="text-slate-500 group-hover:text-purple-400 transition-colors" />
                </Link>

                 {/* Discord Support */}
                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 bg-[#120e20] hover:bg-purple-900/20 border border-purple-900/40 hover:border-purple-500/50 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-[#1a142e] border border-purple-800/40 text-purple-300 group-hover:text-purple-200">
                      <MessageSquare size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                        Discord Support
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Chat with our team
                      </p>
                    </div>
                  </div>
                  <ExternalLink size={15} className="text-slate-500 group-hover:text-purple-400 transition-colors" />
                </a>

                {/* Support Ticket */}
                <a
                  href={`mailto:${supportEmail}`}
                  className="flex items-center justify-between p-3.5 bg-[#120e20] hover:bg-purple-900/20 border border-purple-900/40 hover:border-purple-500/50 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-[#1a142e] border border-purple-800/40 text-purple-300 group-hover:text-purple-200">
                      <Mail size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                        Email Support
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Open a support thread
                      </p>
                    </div>
                  </div>
                  <ExternalLink size={15} className="text-slate-500 group-hover:text-purple-400 transition-colors" />
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
