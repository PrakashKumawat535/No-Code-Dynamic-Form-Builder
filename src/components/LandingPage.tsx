/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  Layers, 
  ShieldCheck, 
  BarChart3, 
  Share2, 
  Settings, 
  MessageSquare, 
  Check, 
  HelpCircle, 
  Mail, 
  UserCheck, 
  Send,
  Lock
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export default function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;
    setContactSuccess(true);
    setTimeout(() => {
      setContactSuccess(false);
      setContactName('');
      setContactEmail('');
      setContactMsg('');
    }, 4000);
  };

  const features = [
    {
      icon: <Layers className="w-6 h-6 text-indigo-500" />,
      title: "Powerful Layout Interface",
      desc: "Drag, drop, and configure 17+ rich field types including professional layouts, custom star ratings, signatures, and file attachments."
    },
    {
      icon: <Settings className="w-6 h-6 text-cyan-500" />,
      title: "Infinite Brand Customizer",
      desc: "Adjust colors, pairing typography, borders, spacing density, gradients, and backgrounds with a live-rendering styling panel."
    },
    {
      icon: <Share2 className="w-6 h-6 text-emerald-500" />,
      title: "One-Click Distributing",
      desc: "Instantly obtain optimized hosted URLs, embeddable code snippets for websites, or custom generated QR codes."
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-pink-500" />,
      title: "Bespoke Analytics & Trends",
      desc: "Track views, submissions, conversion rates, and download data in secure CSV/PDF reports with real-time SVG charting."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-indigo-500" />,
      title: "Enterprise Grade Security",
      desc: "Robust token authorization systems, sanitization shields, standard form captcha logic, and optional local fallback persistence."
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-cyan-500" />,
      title: "Interactive Autoresponses",
      desc: "Set localized success screens or configure prompt webhooks to trigger upon submission validation and asset sync."
    }
  ];

  const FAQs = [
    {
      q: "Can I collect live file uploads and graphical signatures?",
      a: "Yes. Advanced Field configurations include structured drawing canvases to securely log cursors/touch signatures as well as high-performance image/file storage uploads with strict volume controls."
    },
    {
      q: "How does the No-Code styling customizer function?",
      a: "Our theme engine injects customized styles immediately. You can tweak color parameters, border curves, typography (Inter, Poppins, Mono, Serif), internal element margins, and width blocks dynamically."
    },
    {
      q: "Is there support for exporting my collected submissions?",
      a: "Directly from the Admin Analytics tab, you can instantly export all responses into CSV, structured JSON datasets, or print/print-to-pdf full-screen visual summary sheets with one click."
    },
    {
      q: "Does this application require an active MongoDB Connection?",
      a: "By default, our server incorporates a dual-mode database. If a MongoDB Altas connection key is supplied, it acts as a cloud-ready driver. Otherwise, it spins up a robust local filesystem JSON database instantly so you can build forms with no pre-requisite configuration!"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* SaaS Navigation bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-600/20">
              <Layers className="w-5.5 h-5.5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-700 to-cyan-600 bg-clip-text text-transparent">
              FormVibe
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-indigo-600 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-indigo-600 transition-colors">Get In Touch</a>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              onClick={onLogin}
              className="px-4.5 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition"
            >
              Sign In
            </button>
            <button 
              onClick={onGetStarted}
              className="px-3 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-md cursor-pointer transition-all duration-150 whitespace-nowrap"
            >
              <span className="hidden xs:inline">Build Dynamic Form</span>
              <span className="xs:hidden">Build</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="relative pt-12 pb-24 overflow-hidden">
        {/* Soft decorative background circles */}
        <div className="absolute top-1/4 -left-36 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl -z-10" />
        <div className="absolute top-1/3 -right-36 w-96 h-96 bg-cyan-200/40 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 ml-1 mb-6 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100/80 rounded-full shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Empowering Modern SaaS Infrastructure
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1] max-w-4xl mx-auto"
          >
            Create beautifully custom, dynamic forms in{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-cyan-500 to-emerald-500 bg-clip-text text-transparent">
              seconds.
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-medium"
          >
            Our enterprise, no-code visual builder grants teams complete design control, real-time interactive previews, secure signature collections, and high-performance offline analytics reports.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 rounded-xl shadow-lg shadow-indigo-600/30 cursor-pointer flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 active:scale-95"
            >
              Get Started for Free
              <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={onLogin}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-slate-700 bg-white hover:bg-slate-100 hover:text-slate-900 border border-slate-300 rounded-xl shadow-sm cursor-pointer flex items-center justify-center transition-all hover:-translate-y-0.5 active:scale-95"
            >
              Admin Dashboard
            </button>
          </motion.div>

          {/* SaaS Interface Mockup Showcase */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 mx-auto max-w-5xl rounded-2xl bg-white p-2.5 shadow-2xl border border-slate-200"
          >
            <div className="rounded-xl overflow-hidden bg-slate-900 aspect-video relative group">
              {/* Fake Chrome Browser Control Header */}
              <div className="bg-slate-800 px-4 py-3 flex items-center gap-2 border-b border-slate-750">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="mx-auto bg-slate-900/60 text-[10px] text-slate-400 font-mono px-4 py-1 rounded-md w-60 truncate">
                  https://app.formvibe.co/builder
                </div>
              </div>
              
              {/* Graphic Mockup of Builder */}
              <div className="absolute inset-0 top-11 bg-slate-950 flex">
                {/* Field Side panel */}
                <div className="w-1/4 border-r border-slate-800 p-4 text-left hidden sm:flex flex-col gap-3">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Form Elements</span>
                  {["Text Field", "Drop Down", "Stars Key Rating", "Signature Box", "File Upload"].map((el, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-xs text-slate-300 flex items-center gap-2 cursor-pointer hover:bg-slate-855 transition">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      {el}
                    </div>
                  ))}
                </div>

                {/* Main Dynamic Canvas */}
                <div className="flex-1 p-6 flex flex-col justify-between text-left">
                  <div className="max-w-md bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold uppercase">Published</span>
                    <h4 className="text-sm font-bold text-white mt-2">Enterprise Customer Discovery</h4>
                    <p className="text-[11px] text-slate-400 mt-1">Submit feedback and customize application onboarding parameters.</p>
                    
                    <div className="mt-4 gap-3 flex flex-col">
                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850">
                        <label className="text-[10px] text-slate-400 font-bold">Workspace Role</label>
                        <div className="h-6 mt-1 flex gap-2 items-center text-xs text-slate-250">
                          <div className="px-2 py-0.5 bg-indigo-600 rounded text-white text-[9px]">Developer</div>
                          <div className="text-slate-500 text-[9px] cursor-pointer">Support</div>
                        </div>
                      </div>
                      
                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850">
                        <label className="text-[10px] text-slate-400 font-bold">Signature Authorized Approval</label>
                        <div className="mt-1 h-8 bg-slate-900 rounded border border-slate-800 flex items-center justify-center font-mono text-[9px] text-slate-500 italic">
                          draw signature on canvas...
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-slate-500 text-[10px]">
                    <span>Powered by FormVibe API Engine</span>
                    <span className="flex items-center gap-1"><Lock className="w-3 h-3 text-emerald-400" /> AES-256 Encrypted</span>
                  </div>
                </div>

                {/* Design properties sidebar */}
                <div className="w-1/4 border-l border-slate-800 p-4 text-left hidden lg:flex flex-col gap-4">
                  <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">Visual Properties</span>
                  <div className="gap-2.5 flex flex-col">
                    <div>
                      <span className="text-[9px] text-slate-400 block mb-1">Accent Hex Override</span>
                      <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded-full bg-indigo-600" />
                        <span className="text-[10px] text-white font-mono">#4F46E5</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block mb-1">Layout Spacing</span>
                      <div className="h-4 bg-slate-900 rounded flex overflow-hidden p-0.5 border border-slate-800">
                        <div className="flex-1 bg-indigo-600 rounded-sm text-[8px] text-center text-white flex items-center justify-center font-bold">Comfortable</div>
                        <div className="flex-1 text-[8px] text-center text-slate-500 flex items-center justify-center">Compact</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Glowing decorative frame to highlight dynamic properties */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-65 pointer-events-none" />
              <div className="absolute bottom-6 right-6 p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-left text-white max-w-64 hidden sm:block shadow-lg">
                <span className="text-[10px] uppercase font-bold text-indigo-300">Brand Styling Demo</span>
                <p className="text-xs text-slate-200 mt-1">Click customized theme parameters in the panel to overlay typography and border colors live.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features section */}
      <section id="features" className="py-24 bg-white border-y border-slate-250">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              An Enterprise Experience Built for Serious Builders
            </h2>
            <p className="mt-4 text-lg text-slate-600 font-medium">
              FormVibe matches visual agility with deep platform functionality. Design complex surveys, capture files, sign agreements, and export performance charts from a single screen.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feat, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -4 }}
                className="p-8 rounded-2xl bg-slate-50 border border-slate-200/80 hover:shadow-lg transition-all"
              >
                <div className="p-3 bg-white border border-slate-250/60 rounded-xl w-fit mb-5 shadow-sm">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{feat.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 font-medium">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Simple, Transparent Pricing</h2>
            <p className="mt-4 text-lg text-slate-600 font-medium">Build, style, and share unlimited published surveys with no arbitrary boundaries.</p>
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-left flex flex-col justify-between shadow-sm relative">
              <div>
                <span className="text-xs uppercase tracking-wider font-extrabold text-slate-450 block mb-2">Essential</span>
                <h4 className="text-2xl font-bold text-slate-900">Sandbox Trial</h4>
                <p className="text-xs text-slate-500 mt-1 max-h-12 truncate">Best for single-user side projects or testing.</p>
                
                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-900">$0</span>
                  <span className="text-xs font-semibold text-slate-500 ml-1">/ lifetime</span>
                </div>

                <ul className="mt-6 space-y-3.5 text-xs text-slate-650 font-medium">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> 3 Dynamic Form Definitions</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Basic Customizer Themes</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Embedded QR Code Distribution</li>
                  <li className="flex items-center gap-2 text-slate-400 line-through"><Lock className="w-3.5 h-3.5" /> High Volume CSV/Excel PDF Reports</li>
                </ul>
              </div>

              <button 
                onClick={onGetStarted}
                className="mt-8 w-full py-3 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition text-center"
              >
                Sign Up Instantly
              </button>
            </div>

            {/* Professional Plan (Highly Custom Gradient Accent) */}
            <div className="p-8 rounded-2xl bg-white border-2 border-indigo-600 text-left flex flex-col justify-between shadow-xl relative scale-105 z-10">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-600 text-white text-[10px] uppercase tracking-wider font-black rounded-full">
                Highly Recommended
              </div>
              
              <div>
                <span className="text-xs uppercase tracking-wider font-extrabold text-indigo-600 block mb-2">Pro SaaS</span>
                <h4 className="text-2xl font-bold text-slate-900">Professional Cohort</h4>
                <p className="text-xs text-slate-500 mt-1">Excellent for growing startups, freelancers, and designers.</p>
                
                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-900">$19</span>
                  <span className="text-xs font-semibold text-slate-500 ml-1">/ month</span>
                </div>

                <ul className="mt-6 space-y-3.5 text-xs text-indigo-950 font-medium">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Unlimited Form Definitions</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Advanced Star Ratings, Signatures & Files</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Extended Branding Colors & Fonts</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Instant CSV & Excel Data Sync</li>
                </ul>
              </div>

              <button 
                onClick={onGetStarted}
                className="mt-8 w-full py-3.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer shadow-lg shadow-indigo-650/20 active:scale-95 transition text-center"
              >
                Claim Professional Pass
              </button>
            </div>

            {/* Enterprise Plan */}
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-left flex flex-col justify-between shadow-sm relative">
              <div>
                <span className="text-xs uppercase tracking-wider font-extrabold text-slate-45 block mb-2">Power Tier</span>
                <h4 className="text-2xl font-bold text-slate-900">Enterprise Scale</h4>
                <p className="text-xs text-slate-500 mt-1">Designed for corporations requiring localized compliance security.</p>
                
                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-900">$89</span>
                  <span className="text-xs font-semibold text-slate-500 ml-1">/ month</span>
                </div>

                <ul className="mt-6 space-y-3.5 text-xs text-slate-650 font-medium">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Full MongoDB Atlas Provisioning</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Enhanced Rate-Limiting & Helmet Protection</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Custom Domain URL Sync Mapping</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-indigo-500" /> Dedicated 24/7 Priority Assistance</li>
                </ul>
              </div>

              <button 
                onClick={onGetStarted}
                className="mt-8 w-full py-3 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer transition text-center"
              >
                Inquire Sales Team
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white border-y border-slate-250">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Frequently Answered Queries</h2>
            <p className="mt-4 text-base text-slate-600 font-medium">Everything you deserve to clarify concerning security, hosting backups, and theme alignments.</p>
          </div>

          <div className="mt-12 space-y-6">
            {FAQs.map((faq, i) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left">
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-indigo-650 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm sm:text-base">{faq.q}</h4>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">{faq.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-slate-50">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-slate-900">Speak With Analysts</h2>
          <p className="mt-3 text-sm text-slate-650 font-medium">Submit specific inquiries or deployment custom parameter requirements.</p>

          <form onSubmit={handleContactSubmit} className="mt-8 text-left bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500">FullName</label>
              <input 
                type="text" 
                required 
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Eleanor Vance" 
                className="w-full mt-2 p-3 text-xs border border-slate-300 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
            </div>
            
            <div>
              <label className="text-xs font-bold text-slate-500">Email Address</label>
              <input 
                type="email" 
                required 
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="eleanor@vance-media.io" 
                className="w-full mt-2 p-3 text-xs border border-slate-300 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500">Proposed Deployment Scope & Questions</label>
              <textarea 
                required 
                rows={3} 
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="I want to sync dynamic signatures with my custom internal CRM database system..." 
                className="w-full mt-2 p-3 text-xs border border-slate-300 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {contactSuccess && (
              <div className="p-3.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl font-semibold border border-emerald-200 flex items-center gap-1.5 animate-fade-in">
                <Check className="w-4 h-4 shrink-0" />
                Message forwarded! An architect will reach out shortly.
              </div>
            )}

            <button 
              type="submit" 
              className="w-full p-3.5 text-xs text-white font-bold bg-indigo-650 hover:bg-indigo-700 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Send className="w-3.5 h-3.5" />
              Forward Inquiry
            </button>
          </form>
        </div>
      </section>

      {/* Hero CTA Block */}
      <section className="bg-indigo-900 py-16 text-white text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-800/60 rounded-full blur-3xl -z-10" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-extrabold sm:text-4xl">Ready to automate your dynamic data capture?</h3>
          <p className="mt-4 text-xs sm:text-sm text-indigo-200 max-w-xl mx-auto leading-relaxed">
            Register your administrative profile and customize colors, align fields, analyze conversion trends, and receive exports seamlessly.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <button 
              onClick={onGetStarted}
              className="px-7 py-3 text-xs font-bold text-indigo-900 bg-white hover:bg-slate-100 rounded-xl cursor-pointer active:scale-95 transition"
            >
              Get Started Free
            </button>
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-7 py-3 text-xs font-bold text-white bg-indigo-800/80 hover:bg-indigo-800/100 border border-indigo-700 rounded-xl cursor-pointer active:scale-95 transition"
            >
              Read Features Docs
            </button>
          </div>
        </div>
      </section>

      {/* Sticky footer */}
      <footer className="bg-slate-900 text-slate-500 py-12 border-t border-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-base uppercase font-mono tracking-wider">FormVibe Express</span>
            <span className="text-[10px] bg-slate-800 text-indigo-400 px-2 py-0.5 rounded-full border border-slate-750 font-bold">In-Container Preview</span>
          </div>

          <span className="text-[11px] font-medium">
            Copyright © 2026. All rights and compliance standards preserved under regional laws.
          </span>

          <div className="flex items-center gap-4 text-xs">
            <span className="hover:text-indigo-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-indigo-400 cursor-pointer">Data Compliance</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
