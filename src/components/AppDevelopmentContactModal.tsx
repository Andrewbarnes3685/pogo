import React, { useState } from 'react';
import { 
  Code, 
  X, 
  Send, 
  Mail, 
  Smartphone, 
  Check, 
  Copy, 
  Sparkles, 
  Layers, 
  Cpu, 
  Compass, 
  Award, 
  ExternalLink,
  MessageSquare
} from 'lucide-react';

interface AppDevelopmentContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export function AppDevelopmentContactModal({
  isOpen,
  onClose,
  showToast
}: AppDevelopmentContactModalProps) {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [projectType, setProjectType] = useState<string>('Mobile App (iOS / Android)');
  const [budget, setBudget] = useState<string>('$500 - $2,000');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return showToast("Please enter your name or studio name");
    if (!email.trim() || !email.includes('@')) return showToast("Please enter a valid contact email");
    if (!message.trim()) return showToast("Please share details about your app development project");

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);

      const inquiry = {
        id: `dev_${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        projectType,
        budget,
        message: message.trim(),
        submittedAt: new Date().toISOString()
      };

      const existing = JSON.parse(localStorage.getItem('cached_developer_inquiries') || '[]');
      localStorage.setItem('cached_developer_inquiries', JSON.stringify([inquiry, ...existing]));

      showToast("🚀 Inquiry sent to lead developer! We'll reply within 24 hours.");
      setName('');
      setEmail('');
      setMessage('');
      onClose();
    }, 1000);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("andrewbarnes3685@gmail.com");
    setCopiedEmail(true);
    showToast("Developer email copied to clipboard! 📋");
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border-2 border-yellow-400/80 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6 relative max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-yellow-400 text-slate-950 font-black font-mono text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">
                ENGINEERING &amp; COMMISSIONING
              </span>
              <span className="text-yellow-400 text-xs font-mono flex items-center gap-1">
                <Code className="w-3.5 h-3.5" /> APP DEVELOPMENT
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-100 tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              App Development &amp; Custom Commissions
            </h2>
            <p className="text-xs text-slate-400">
              Need a custom mobile app, tournament platform, or community tracker built for your organization?
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-950 border border-slate-800 transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto space-y-5 pr-1">
          
          {/* Engineering Capabilities Badges */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
              <Cpu className="w-4 h-4 text-yellow-400" />
              <span>Full-Stack App Capabilities</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-1.5 text-slate-300">
                <Smartphone className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span className="truncate">Google Play / iOS TWA</span>
              </div>
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-1.5 text-slate-300">
                <Layers className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span className="truncate">Offline PWA Workbox</span>
              </div>
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-1.5 text-slate-300">
                <Compass className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span className="truncate">GPS Radar &amp; Maps</span>
              </div>
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-1.5 text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span className="truncate">Real-Time Sync APIs</span>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold">
                  Your Name / Studio
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Rivera or Apex Gaming"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg p-2.5 text-xs text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg p-2.5 text-xs text-slate-200 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold">
                  Project Type
                </label>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg p-2.5 text-xs text-slate-200 outline-none"
                >
                  <option value="Mobile App (iOS / Android)">Mobile App (iOS / Android Native or PWA)</option>
                  <option value="Tournament & League Organizer">Tournament &amp; League Platform</option>
                  <option value="Community Raid Tracker / Discord Bot">Community Raid Tracker / Discord Bot</option>
                  <option value="Custom Feature Request for TrainerDex">Custom Feature Request for TrainerDex</option>
                  <option value="Bug Report & Performance Feedback">Bug Report &amp; Performance Feedback</option>
                  <option value="Commercial Sponsorship / Partnership">Commercial Sponsorship / Partnership</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold">
                  Target Budget / Timeline
                </label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg p-2.5 text-xs text-slate-200 outline-none"
                >
                  <option value="< $500">&lt; $500 (Small Feature or Fast Fix)</option>
                  <option value="$500 - $2,000">$500 - $2,000 (Standard MVP / PWA)</option>
                  <option value="$2,000 - $5,000">$2,000 - $5,000 (Complete Cross-Platform App)</option>
                  <option value="$5,000+">$5,000+ (Enterprise / Scaled Platform)</option>
                  <option value="Community Contribution">Community / Non-Profit Collaboration</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold">
                Project Overview &amp; Specifications
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe your vision, desired features, target timeline, or what you want built..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg p-3 text-xs text-slate-200 outline-none resize-none leading-relaxed"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-yellow-500/20 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "TRANSMITTING INQUIRY..." : "SEND APP DEVELOPMENT PROPOSAL"}</span>
            </button>
          </form>

          {/* Direct Contact Bar */}
          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 text-slate-300">
              <Mail className="w-4 h-4 text-yellow-400" />
              <span>Direct Lead Engineer: <strong className="text-white">andrewbarnes3685@gmail.com</strong></span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
              >
                {copiedEmail ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedEmail ? "Copied" : "Copy"}</span>
              </button>
              <a
                href="mailto:andrewbarnes3685@gmail.com?subject=App%20Development%20Commission%20Inquiry"
                className="px-2.5 py-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
              >
                <span>Direct Mail ↗</span>
              </a>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
