import React, { useState, useMemo } from 'react';
import {
  X,
  Star,
  Zap,
  ShieldCheck,
  Calendar,
  Bell,
  Sparkles,
  Award,
  CreditCard,
  CheckCircle2,
  Lock,
  RefreshCw,
  Download,
  Store,
  ShoppingBag,
  TrendingUp,
  ExternalLink,
  MapPin,
  Users,
  BarChart3,
  PlusCircle
} from 'lucide-react';
import { syncQuotaWithSubscriptionTier } from '../utils/tokenQuotaGovernor.ts';

export interface SponsoredEventPayload {
  storeName: string;
  city: string;
  state: string;
  eventTitle: string;
  platform: 'Pokémon GO' | 'TCG' | 'Console / VGC' | 'Community Match';
  date: string;
  isFree: boolean;
  admissionCost: number;
  details: string;
}

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSubscribed: boolean;
  onSubscribeSuccess: () => void;
  onCancelSubscription: () => void;
  onCreateSponsoredEvent?: (payload: SponsoredEventPayload) => void;
  showToast: (msg: string) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  isSubscribed,
  onSubscribeSuccess,
  onCancelSubscription,
  onCreateSponsoredEvent,
  showToast
}) => {
  const [activeTab, setActiveTab] = useState<'trainer' | 'store' | 'economics' | 'gear'>('trainer');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);

  // Store Sponsor Form States
  const [storeName, setStoreName] = useState('Apex Card Lounge & Gaming');
  const [storeCity, setStoreCity] = useState('Saginaw');
  const [storeState, setStoreState] = useState('MI');
  const [sponsorEventTitle, setSponsorEventTitle] = useState('Weekend League Cup & Trade Night ($1,000 Prize Wall)');
  const [sponsorPlatform, setSponsorPlatform] = useState<'Pokémon GO' | 'TCG' | 'Console / VGC' | 'Community Match'>('TCG');
  const [sponsorDate, setSponsorDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [sponsorIsFree, setSponsorIsFree] = useState(true);

  // Unit Economics & Scalability Simulator States
  const [simMau, setSimMau] = useState<number>(25000);
  const [simProConvPct, setSimProConvPct] = useState<number>(4.5);
  const [simSponsoredStores, setSimSponsoredStores] = useState<number>(40);
  const [simCacheHitPct, setSimCacheHitPct] = useState<number>(85);

  const unitEconomics = useMemo(() => {
    const proSubscribers = Math.round(simMau * (simProConvPct / 100));
    const consumerMrr = proSubscribers * 1.0; // $1/mo Pro Pass
    const b2bStoreMrr = simSponsoredStores * 19.99; // $19.99/mo LGS Sponsor
    const affiliateMrr = Math.round(simMau * 0.012 * 2.5); // 1.2% gear click conversion @ $2.50 avg commission
    const totalMrr = consumerMrr + b2bStoreMrr + affiliateMrr;
    const totalArr = totalMrr * 12;

    // Token cost math:
    // Average active user makes ~4 AI requests/month; with LRU cache hit rate (e.g. 85%), only 15% hit Gemini API.
    // Gemini 4 Hydrogen blended cost with 24h LRU caching is ~$0.0004 per uncached structured call.
    const uncachedCallsPerMonth = simMau * 4 * ((100 - simCacheHitPct) / 100);
    const aiComputeCostUsd = uncachedCallsPerMonth * 0.0004;
    const baseInfraCostUsd = simMau <= 10000 ? 20 : simMau <= 100000 ? 65 : 220;
    const stripeProcessingFees = consumerMrr * 0.08 + b2bStoreMrr * 0.035;
    const totalMonthlyCosts = aiComputeCostUsd + baseInfraCostUsd + stripeProcessingFees;
    const netMonthlyProfit = totalMrr - totalMonthlyCosts;
    const netMarginPct = totalMrr > 0 ? Math.max(0, (netMonthlyProfit / totalMrr) * 100) : 0;

    return {
      proSubscribers,
      consumerMrr,
      b2bStoreMrr,
      affiliateMrr,
      totalMrr,
      totalArr,
      aiComputeCostUsd,
      baseInfraCostUsd,
      totalMonthlyCosts,
      netMonthlyProfit,
      netMarginPct
    };
  }, [simMau, simProConvPct, simSponsoredStores, simCacheHitPct]);

  if (!isOpen) return null;

  const handleCheckoutTrainer = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      onSubscribeSuccess();
      const subData = {
        active: true,
        tier: 'trainer_pro',
        plan: billingCycle,
        price: billingCycle === 'monthly' ? '$1.00/mo' : '$10.00/yr',
        dailyAiCredits: 100,
        activatedAt: new Date().toISOString(),
        nextBillingDate: new Date(
          Date.now() + (billingCycle === 'monthly' ? 30 : 365) * 86400000
        ).toLocaleDateString()
      };
      localStorage.setItem('cached_trainer_pro_subscription', JSON.stringify(subData));
      syncQuotaWithSubscriptionTier();
      showToast('Welcome to Trainer Club Pro! 100 Daily AI Credits & Pro Perks Unlocked! ⭐');
    }, 600);
  };

  const handleCheckoutStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !sponsorEventTitle.trim()) {
      showToast('Please enter your Store Name and Featured Event Title.');
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const sponsorData = {
        active: true,
        tier: 'store_sponsor',
        storeName: storeName.trim(),
        storeCity: storeCity.trim() || 'Saginaw',
        storeState: storeState.trim() || 'MI',
        eventTitle: sponsorEventTitle.trim(),
        price: '$19.99/mo',
        activatedAt: new Date().toISOString()
      };
      localStorage.setItem('cached_trainer_store_sponsor', JSON.stringify(sponsorData));

      if (onCreateSponsoredEvent) {
        onCreateSponsoredEvent({
          storeName: storeName.trim(),
          city: storeCity.trim() || 'Saginaw',
          state: storeState.trim() || 'MI',
          eventTitle: sponsorEventTitle.trim(),
          platform: sponsorPlatform,
          date: sponsorDate,
          isFree: sponsorIsFree,
          admissionCost: sponsorIsFree ? 0 : 10,
          details: `Official Verified Local Game Store (LGS) Sponsored Event hosted by ${storeName.trim()} in ${storeCity.trim()}, ${storeState.trim()}. Featured prize support, trade tables, and Play! Pokémon check-in.`
        });
      }

      showToast(`Verified Store Sponsorship Active! "${sponsorEventTitle.trim()}" pinned to live schedule! 🏪`);
      onClose();
    }, 600);
  };

  const handleCancel = () => {
    onCancelSubscription();
    localStorage.removeItem('cached_trainer_pro_subscription');
    syncQuotaWithSubscriptionTier();
    showToast('Trainer Club Pro subscription canceled. Reverted to 15 Free Daily AI Credits.');
  };

  const handleDownloadInvoice = () => {
    const saved = localStorage.getItem('cached_trainer_pro_subscription');
    const parsed = saved ? JSON.parse(saved) : { plan: 'monthly', price: '$1.00', activatedAt: new Date().toISOString() };
    const receiptText = [
      '==========================================',
      '       TRAINERDEX CLUB PRO RECEIPT        ',
      '==========================================',
      `Receipt ID: TDEX-${Math.floor(100000 + Math.random() * 900000)}`,
      `Date: ${new Date(parsed.activatedAt || Date.now()).toLocaleString()}`,
      `Plan: Trainer Club Pro (${(parsed.plan || 'monthly').toUpperCase()})`,
      `Amount Paid: ${parsed.price || '$1.00'}`,
      'AI Quota Tier: 100 Daily Gemini AI Credits',
      'Status: PAID & ACTIVE',
      '------------------------------------------',
      'Perks Included:',
      '- 100 Daily AI Strategy Credits (6.6x Free Tier)',
      '- Unlimited Background Calendar Auto-Sync',
      '- Priority Push Notification Raid Alarms',
      '- Multi-Device Encrypted Profile Backup',
      '- Ad-Free Supporter Badge',
      '=========================================='
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'trainerdex_pro_receipt.txt');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded receipt!');
  };

  const perks = [
    {
      icon: <Sparkles className="w-4 h-4 text-yellow-400" />,
      title: '100 Daily AI Strategy Credits (Up from 15)',
      desc: 'Unlock 6.6x more daily Gemini 4 Hydrogen team builds, raid counters, and turn coaching.'
    },
    {
      icon: <Bell className="w-4 h-4 text-emerald-400" />,
      title: 'Real-Time Push Raid & Event Alarms',
      desc: 'Custom pre-event countdown notifications (5m, 15m, 30m, 60m) so you never miss a Raid Hour.'
    },
    {
      icon: <Calendar className="w-4 h-4 text-blue-400" />,
      title: 'Automated 24-Month .ICS Calendar Feeds',
      desc: 'One-click RFC 5545 sync with Google Calendar, Apple iOS Calendar, and Microsoft Outlook.'
    },
    {
      icon: <Zap className="w-4 h-4 text-purple-400" />,
      title: 'Pro Battle Arena & Trade Ledger Perks',
      desc: 'Unlimited offline VGC Champion practice logs, IV floor calculators, and exportable TCG trade receipts.'
    }
  ];

  const affiliateGear = [
    {
      title: 'Anker Prime 20,000mAh 200W Power Bank',
      category: 'Commuter Raid Essential',
      price: '$89.99',
      tag: '3-Hour Community Day Survival',
      desc: 'Charges two phones + Nintendo Switch simultaneously at high speed during all-day park events.'
    },
    {
      title: 'Dragon Shield Matte Dual-Spec Sleeves (100ct)',
      category: 'TCG Tournament Legal',
      price: '$11.99',
      tag: 'Judge Approved Opaque Back',
      desc: 'Zero-glare tournament sleeves with black interior to prevent double-faced card markings.'
    },
    {
      title: 'Vault X 12-Pocket Exo-Tec Zip Binder',
      category: 'Collector & Trade Ledger',
      price: '$32.99',
      tag: 'Holds 480 Double-Sleeved Cards',
      desc: 'PVC-free side-loading archival binder built for safe local game store trading.'
    },
    {
      title: 'Pokémon GO Plus + Official Auto-Spinner',
      category: 'Hands-Free Catch & Spin',
      price: '$54.99',
      tag: 'Throws Great & Ultra Balls',
      desc: 'Automatically spins PokéStops and catches Pokémon while commuting or walking with family.'
    }
  ];

  return (
    <div
      className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border-2 border-yellow-400/50 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl p-5 sm:p-6 space-y-5 relative my-auto animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-100 p-1.5 rounded-xl hover:bg-slate-800 transition cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1.5 pr-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-400/15 border border-yellow-400/30 text-yellow-300 text-[10px] font-mono font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-yellow-400" />
            <span>TrainerDex Commercial &amp; Scalability Hub</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
            Support, Sponsor &amp; Scale TrainerDex
          </h3>
          <p className="text-xs text-slate-400">
            Multi-sided revenue engine combining $1 micro-subscriptions, self-serve Local Game Store event pinning, and high-margin server caching.
          </p>
        </div>

        {/* 4-Way Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('trainer')}
            className={`py-2 px-2 rounded-lg font-mono text-[10px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'trainer'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>$1 Club Pro</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('store')}
            className={`py-2 px-2 rounded-lg font-mono text-[10px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'store'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>LGS B2B Sponsor</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('economics')}
            className={`py-2 px-2 rounded-lg font-mono text-[10px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'economics'
                ? 'bg-emerald-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Profit &amp; Scale</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('gear')}
            className={`py-2 px-2 rounded-lg font-mono text-[10px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'gear'
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Trainer Gear</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: TRAINER CLUB PRO ($1/MO OR $10/YR)                      */}
        {/* ============================================================== */}
        {activeTab === 'trainer' && (
          <div className="space-y-4">
            {isSubscribed ? (
              <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-100 uppercase font-mono">
                        Trainer Club Pro Active
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        100 Daily AI Credits + Priority Raid Alarms Unlocked
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full text-[10px] font-mono font-bold">
                    100 CREDITS / DAY
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <button
                    type="button"
                    onClick={handleDownloadInvoice}
                    className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel Pass</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setBillingCycle('monthly')}
                    className={`p-3.5 rounded-xl border transition cursor-pointer relative flex flex-col justify-between ${
                      billingCycle === 'monthly'
                        ? 'bg-yellow-400/10 border-yellow-400 shadow-md shadow-yellow-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">Monthly Pass</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl font-black text-slate-100 tabular-nums">$1</span>
                        <span className="text-xs text-slate-400 font-mono">/ month</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5">
                      Upgrades your daily AI quota from 15 to 100 credits/day + full alarms.
                    </p>
                  </div>

                  <div
                    onClick={() => setBillingCycle('yearly')}
                    className={`p-3.5 rounded-xl border transition cursor-pointer relative flex flex-col justify-between ${
                      billingCycle === 'yearly'
                        ? 'bg-yellow-400/10 border-yellow-400 shadow-md shadow-yellow-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="absolute -top-2.5 right-3 bg-emerald-400 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
                      2 MONTHS FREE
                    </span>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">Annual Pass</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl font-black text-slate-100 tabular-nums">$10</span>
                        <span className="text-xs text-slate-400 font-mono">/ year</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5">
                      Full 365-day access with 100 daily AI credits &amp; locked pricing.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {perks.map((perk, index) => (
                    <div
                      key={index}
                      className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-xl flex items-start gap-2.5"
                    >
                      <div className="p-1 bg-slate-900 rounded shrink-0 mt-0.5">{perk.icon}</div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-200">{perk.title}</h5>
                        <p className="text-[10px] text-slate-400 leading-normal mt-0.5">{perk.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCheckoutTrainer}
                  disabled={isProcessing}
                  className="w-full py-3 px-4 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-yellow-500/20 disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {isProcessing
                      ? 'Securing Pass...'
                      : `Unlock Trainer Pro (100 Daily AI Credits) — ${billingCycle === 'monthly' ? '$1.00 / Mo' : '$10.00 / Yr'}`}
                  </span>
                </button>
              </>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: LOCAL STORE & EVENT ORGANIZER SPONSOR ($19.99/MO)      */}
        {/* ============================================================== */}
        {activeTab === 'store' && (
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-amber-500/10 via-yellow-400/5 to-transparent border border-yellow-400/30 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-yellow-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                  <Store className="w-4 h-4" /> SELF-SERVE LOCAL GAME STORE (LGS) SPONSORSHIP
                </span>
                <span className="text-lg font-black text-slate-100 font-mono tabular-nums">
                  $19.99 <span className="text-xs text-slate-400 font-normal">/ mo</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Publish your store&apos;s weekly League Challenges, Prereleases, or Trade Nights directly to the top of the live TrainerDex schedule with a verified badge.
              </p>
            </div>

            <form
              onSubmit={handleCheckoutStore}
              className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800 font-mono text-xs"
            >
              <h4 className="text-xs font-bold text-yellow-400 uppercase flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" />
                <span>Pin Your Store&apos;s Sponsored Event to the Live Feed</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-slate-400 block mb-1">Store / Venue Name</label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={e => setStoreName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:border-yellow-400 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">City</label>
                    <input
                      type="text"
                      value={storeCity}
                      onChange={e => setStoreCity(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 focus:border-yellow-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">State</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={storeState}
                      onChange={e => setStoreState(e.target.value.toUpperCase())}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 focus:border-yellow-400 outline-none uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-slate-400 block mb-1">Sponsored Event Headline</label>
                  <input
                    type="text"
                    required
                    value={sponsorEventTitle}
                    onChange={e => setSponsorEventTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:border-yellow-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Format</label>
                  <select
                    value={sponsorPlatform}
                    onChange={e => setSponsorPlatform(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="TCG">Pokémon TCG</option>
                    <option value="Pokémon GO">Pokémon GO</option>
                    <option value="Console / VGC">Console / VGC</option>
                    <option value="Community Match">Community Trade</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 items-center">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Event Date</label>
                  <input
                    type="date"
                    value={sponsorDate}
                    onChange={e => setSponsorDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 tabular-nums"
                  />
                </div>
                <div className="pt-4">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                    <input
                      type="checkbox"
                      checked={sponsorIsFree}
                      onChange={e => setSponsorIsFree(e.target.checked)}
                      className="accent-yellow-400"
                    />
                    <span>Free Entry / Family Friendly</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-2.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow disabled:opacity-50"
              >
                <Store className="w-4 h-4" />
                <span>
                  {isProcessing
                    ? 'Publishing Verified Store Event...'
                    : 'Activate Sponsorship & Pin Event Now · $19.99 / Mo'}
                </span>
              </button>
            </form>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: UNIT ECONOMICS & SCALABILITY SIMULATOR (PROFIT & SCALE) */}
        {/* ============================================================== */}
        {activeTab === 'economics' && (
          <div className="space-y-4 font-mono">
            <div className="p-3.5 bg-emerald-950/30 border border-emerald-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-400 block">
                  SaaS + B2B Marketplace Unit Economics Simulator
                </span>
                <p className="text-[11px] text-slate-300">
                  Because the 24-month event compiler &amp; 18-type/trade calculators run 100% deterministically on the client and AI queries are guarded by a 24h LRU cache + daily quota, gross margins exceed 92% at scale.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-emerald-400 text-slate-950 font-black text-xs tabular-nums shrink-0">
                {unitEconomics.netMarginPct.toFixed(1)}% MARGIN
              </span>
            </div>

            {/* Interactive Scale Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Monthly Active Users (MAU)</span>
                  <span className="font-black text-yellow-400 tabular-nums">{simMau.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={250000}
                  step={1000}
                  value={simMau}
                  onChange={e => setSimMau(Number(e.target.value))}
                  className="w-full accent-yellow-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">$1 Pro Conversion Rate</span>
                  <span className="font-black text-emerald-400 tabular-nums">{simProConvPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={simProConvPct}
                  onChange={e => setSimProConvPct(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Sponsored LGS Stores ($19.99/mo)</span>
                  <span className="font-black text-blue-400 tabular-nums">{simSponsoredStores} Stores</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={500}
                  step={5}
                  value={simSponsoredStores}
                  onChange={e => setSimSponsoredStores(Number(e.target.value))}
                  className="w-full accent-blue-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">24h Server LRU Cache Hit Rate</span>
                  <span className="font-black text-purple-300 tabular-nums">{simCacheHitPct}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={95}
                  step={5}
                  value={simCacheHitPct}
                  onChange={e => setSimCacheHitPct(Number(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Live Financial Breakdown Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[9px] text-slate-500 uppercase block">Monthly Revenue (MRR)</span>
                <span className="text-base font-black text-slate-100 tabular-nums">
                  ${Math.round(unitEconomics.totalMrr).toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5 tabular-nums">
                  {unitEconomics.proSubscribers.toLocaleString()} Pro + {simSponsoredStores} LGS
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[9px] text-slate-500 uppercase block">Annual Run Rate (ARR)</span>
                <span className="text-base font-black text-yellow-400 tabular-nums">
                  ${Math.round(unitEconomics.totalArr).toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5">3 Revenue Streams</span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[9px] text-slate-500 uppercase block">Gemini AI + Infra Cost</span>
                <span className="text-base font-black text-rose-300 tabular-nums">
                  ${unitEconomics.totalMonthlyCosts.toFixed(0)}/mo
                </span>
                <span className="text-[9px] text-slate-400 block mt-0.5 tabular-nums">
                  AI Token Cost: ${unitEconomics.aiComputeCostUsd.toFixed(2)}
                </span>
              </div>

              <div className="p-3 bg-emerald-950/30 border border-emerald-500/40 rounded-xl">
                <span className="text-[9px] text-emerald-300 uppercase block">Net Monthly Profit</span>
                <span className="text-base font-black text-emerald-400 tabular-nums">
                  +${Math.round(unitEconomics.netMonthlyProfit).toLocaleString()}
                </span>
                <span className="text-[9px] text-emerald-300/80 block mt-0.5 tabular-nums">
                  ${Math.round(unitEconomics.netMonthlyProfit * 12).toLocaleString()}/yr Net
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: CURATED TRAINER GEAR & AFFILIATE RECOMMENDATIONS        */}
        {/* ============================================================== */}
        {activeTab === 'gear' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">
                Recommended tournament &amp; raid gear vetted by community champions:
              </span>
              <span className="text-[10px] font-mono text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded border border-yellow-400/20">
                AFFILIATE PARTNER HUB
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {affiliateGear.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase">{item.category}</span>
                      <span className="text-[9px] font-mono text-slate-300 font-bold tabular-nums">{item.price}</span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-100 mt-0.5">{item.title}</h5>
                    <p className="text-[10px] text-slate-400 leading-normal mt-1">{item.desc}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
                    <span className="text-[9px] font-mono text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded font-bold">
                      {item.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => showToast(`Opening verified partner listing for ${item.title}...`)}
                      className="text-[10px] text-slate-300 hover:text-yellow-400 font-mono flex items-center gap-1 cursor-pointer transition underline"
                    >
                      <span>View Partner</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Disclaimer */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-[10px] text-slate-500 leading-normal font-mono">
          <p>
            <strong>Intellectual Property &amp; Commercial Disclaimer:</strong> TrainerDex is an independent software utility. Subscriptions and B2B venue sponsorships cover cloud hosting, calendar syndication, and software engineering—never official Nintendo, Creatures Inc., GAME FREAK, or Niantic intellectual property.
          </p>
        </div>
      </div>
    </div>
  );
};
