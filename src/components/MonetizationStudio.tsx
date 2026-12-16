import React, { useState, useMemo, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  TrendingUp,
  Store,
  CreditCard,
  Sparkles,
  CheckCircle2,
  Download,
  ExternalLink,
  Copy,
  Check,
  QrCode,
  Globe,
  BarChart3,
  Layers,
  ShieldCheck,
  Smartphone,
  Search,
  Zap,
  PlusCircle,
  Code2,
  FileText
} from 'lucide-react';
import { syncQuotaWithSubscriptionTier } from '../utils/tokenQuotaGovernor.ts';
import type { SponsoredEventPayload } from './SubscriptionModal.tsx';

interface MonetizationStudioProps {
  isSubscribed: boolean;
  onSubscribeSuccess: () => void;
  onCancelSubscription: () => void;
  onCreateSponsoredEvent: (payload: SponsoredEventPayload) => void;
  onOpenInstallHub: () => void;
  eventsCount: number;
  showToast: (msg: string) => void;
}

type StudioTab = 'pricing' | 'lgs' | 'affiliate' | 'whitelabel' | 'economics';

export const MonetizationStudio: React.FC<MonetizationStudioProps> = ({
  isSubscribed,
  onSubscribeSuccess,
  onCancelSubscription,
  onCreateSponsoredEvent,
  onOpenInstallHub,
  eventsCount,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('pricing');
  const [billingCycle, setBillingCycle] = useState<'weekend' | 'monthly' | 'annual'>('annual');

  // B2B Local Game Store (LGS) Sponsor & QR Flyer Builder
  const [storeName, setStoreName] = useState('Apex Card Lounge & Gaming');
  const [storeCity, setStoreCity] = useState('Saginaw');
  const [storeState, setStoreState] = useState('MI');
  const [eventTitle, setEventTitle] = useState('Friday League Cup & Trade Night ($1,000 Prize Wall)');
  const [eventPlatform, setEventPlatform] = useState<'Pokémon GO' | 'TCG' | 'Console / VGC' | 'Community Match'>('TCG');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().slice(0, 10);
  });
  const [eventIsFree, setEventIsFree] = useState<boolean>(true);
  const [lgsTier, setLgsTier] = useState<'starter' | 'pro'>('starter');
  const [flyerQrDataUrl, setFlyerQrDataUrl] = useState<string>('');

  // Affiliate & Collector Price-Comp Engine
  const [affiliateTag, setAffiliateTag] = useState<string>(() => {
    try {
      return localStorage.getItem('trainerdex_affiliate_tag') || 'trainerdex-20';
    } catch {
      return 'trainerdex-20';
    }
  });
  const [compQuery, setCompQuery] = useState<string>('Umbreon VMAX Alt Art 215/203');

  // White-Label Community / Discord League Licensing
  const [leagueName, setLeagueName] = useState<string>('Great Lakes Raid & VGC League');
  const [leagueDiscord, setLeagueDiscord] = useState<string>('discord.gg/greatlakes-trainers');
  const [leagueAccent, setLeagueAccent] = useState<string>('#facc15');
  const [copiedEmbed, setCopiedEmbed] = useState<boolean>(false);

  // Profit, App Store Tax & Multi-Stream Economics Simulator
  const [simMau, setSimMau] = useState<number>(25000);
  const [simProPct, setSimProPct] = useState<number>(3.5);
  const [simWeekendPassPct, setSimWeekendPassPct] = useState<number>(6.0);
  const [simLgsStores, setSimLgsStores] = useState<number>(35);
  const [simWhiteLabelLeagues, setSimWhiteLabelLeagues] = useState<number>(12);
  const [distributionChannel, setDistributionChannel] = useState<'direct-apk-web' | 'store-small-biz' | 'store-standard'>('direct-apk-web');

  const publicOrigin =
    typeof window !== 'undefined'
      ? window.location.origin.replace('ais-dev-', 'ais-pre-')
      : 'https://ais-pre-pxj3hqoelqowhbyh6wgs7b-611030869387.us-east1.run.app';

  // Generate real scannable QR code for the LGS Store Event Poster
  useEffect(() => {
    const checkInUrl = `${publicOrigin}/?event=${encodeURIComponent(eventTitle)}&store=${encodeURIComponent(storeName)}`;
    QRCode.toDataURL(checkInUrl, {
      width: 200,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then(setFlyerQrDataUrl)
      .catch(() => {});
  }, [publicOrigin, eventTitle, storeName]);

  const handleSaveAffiliateTag = (val: string) => {
    setAffiliateTag(val);
    try {
      localStorage.setItem('trainerdex_affiliate_tag', val);
    } catch {}
  };

  // Multi-Stream Financial & Store-Tax Math
  const economics = useMemo(() => {
    const proUsers = Math.round(simMau * (simProPct / 100));
    const weekendBuyers = Math.round(simMau * (simWeekendPassPct / 100));

    // Blended ARPU: $3.99/mo or $29.99/yr (~$3.25/mo blended), $0.99 weekend pass
    const consumerSubMrr = proUsers * 3.25;
    const weekendPassMrr = weekendBuyers * 0.99;
    const lgsB2bMrr = simLgsStores * 39; // Blended $29 Starter & $79 Pro stores
    const whiteLabelMrr = simWhiteLabelLeagues * 49;
    const affiliateMrr = Math.round(simMau * 0.018 * 3.2); // 1.8% click-to-buy @ $3.20 avg TCG/gear commission

    const grossMrr = consumerSubMrr + weekendPassMrr + lgsB2bMrr + whiteLabelMrr + affiliateMrr;

    // Payment / App Store fee comparison
    const consumerGross = consumerSubMrr + weekendPassMrr;
    const b2bGross = lgsB2bMrr + whiteLabelMrr;
    const consumerFeeRate =
      distributionChannel === 'direct-apk-web'
        ? 0.042 // Stripe blended on $3.25 + $0.99
        : distributionChannel === 'store-small-biz'
        ? 0.15 // Apple / Google Small Business Program
        : 0.30; // Standard App Store / Play Store 30%
    const paymentFees = consumerGross * consumerFeeRate + b2bGross * 0.032;

    // Gemini 4 Hydrogen + 24h LRU cache (85% hit rate) + PokeAPI client cache
    const uncachedAiCalls = simMau * 4 * 0.15;
    const aiCost = uncachedAiCalls * 0.00035;
    const infraCost = simMau <= 15000 ? 25 : simMau <= 100000 ? 75 : 240;

    const totalCosts = paymentFees + aiCost + infraCost;
    const netMonthlyProfit = grossMrr - totalCosts;
    const netMarginPct = grossMrr > 0 ? Math.max(0, (netMonthlyProfit / grossMrr) * 100) : 0;

    // Compare how much store tax is saved vs 30% App Store fee
    const savedVsStoreTax = consumerGross * (0.30 - consumerFeeRate);

    return {
      proUsers,
      weekendBuyers,
      consumerSubMrr,
      weekendPassMrr,
      lgsB2bMrr,
      whiteLabelMrr,
      affiliateMrr,
      grossMrr,
      grossArr: grossMrr * 12,
      paymentFees,
      aiCost,
      infraCost,
      totalCosts,
      netMonthlyProfit,
      netAnnualProfit: netMonthlyProfit * 12,
      netMarginPct,
      savedVsStoreTax,
    };
  }, [simMau, simProPct, simWeekendPassPct, simLgsStores, simWhiteLabelLeagues, distributionChannel]);

  const handleActivateConsumerPlan = (plan: 'weekend' | 'monthly' | 'annual') => {
    const planDetails =
      plan === 'weekend'
        ? { price: '$0.99 (48h Pass)', days: 2, label: 'Event Weekend Pass' }
        : plan === 'monthly'
        ? { price: '$3.99/mo', days: 30, label: 'Trainer Pro Monthly' }
        : { price: '$29.99/yr', days: 365, label: 'Trainer Pro Annual' };

    const subData = {
      active: true,
      tier: 'trainer_pro',
      plan,
      price: planDetails.price,
      dailyAiCredits: 100,
      activatedAt: new Date().toISOString(),
      nextBillingDate: new Date(Date.now() + planDetails.days * 86400000).toLocaleDateString(),
    };
    localStorage.setItem('cached_trainer_pro_subscription', JSON.stringify(subData));
    syncQuotaWithSubscriptionTier();
    onSubscribeSuccess();
    showToast(`Activated ${planDetails.label} (${planDetails.price}) — 100 Daily Gemini 4 Credits Unlocked!`);
  };

  const handlePublishLgsEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim() || !eventTitle.trim()) {
      showToast('Enter both a Store Name and Event Headline.');
      return;
    }
    onCreateSponsoredEvent({
      storeName: storeName.trim(),
      city: storeCity.trim() || 'Saginaw',
      state: storeState.trim() || 'MI',
      eventTitle: eventTitle.trim(),
      platform: eventPlatform,
      date: eventDate,
      isFree: eventIsFree,
      admissionCost: eventIsFree ? 0 : 10,
      details: `Verified Local Game Store (${lgsTier === 'pro' ? 'Pro Partner' : 'Sponsored Host'}) event at ${storeName.trim()} (${storeCity.trim()}, ${storeState.trim()}). Scan the store QR flyer for instant schedule sync & raid check-in.`,
    });
    showToast(`Pinned "${eventTitle.trim()}" for ${storeName.trim()} to the live schedule!`);
  };

  // Download crisp printable SVG store window flyer with embedded QR code
  const handleDownloadStoreFlyerSvg = () => {
    const safeStore = storeName.replace(/[<>&"]/g, '');
    const safeEvent = eventTitle.replace(/[<>&"]/g, '');
    const safeLoc = `${storeCity}, ${storeState}`.replace(/[<>&"]/g, '');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1040" viewBox="0 0 800 1040">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="800" height="1040" fill="url(#bg)"/>
  <rect x="36" y="36" width="728" height="968" rx="28" fill="none" stroke="#facc15" stroke-width="4"/>
  <text x="400" y="110" text-anchor="middle" fill="#facc15" font-family="monospace" font-size="22" font-weight="700" letter-spacing="4">VERIFIED LOCAL GAME STORE EVENT</text>
  <text x="400" y="185" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="44" font-weight="900">${safeStore.slice(0, 28)}</text>
  <text x="400" y="232" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="22">${safeLoc} · ${eventPlatform} · ${eventDate}</text>
  <rect x="80" y="275" width="640" height="125" rx="18" fill="#0f172a" stroke="#334155" stroke-width="2"/>
  <text x="400" y="330" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="28" font-weight="800">${safeEvent.slice(0, 42)}</text>
  <text x="400" y="370" text-anchor="middle" fill="#34d399" font-family="monospace" font-size="20" font-weight="700">${eventIsFree ? 'FREE ADMISSION · FAMILY FRIENDLY' : 'COMPETITIVE TOURNAMENT ENTRY · PRIZE SUPPORT'}</text>
  <rect x="240" y="445" width="320" height="320" rx="24" fill="#ffffff"/>
  ${flyerQrDataUrl ? `<image href="${flyerQrDataUrl}" x="260" y="465" width="280" height="280"/>` : ''}
  <text x="400" y="825" text-anchor="middle" fill="#facc15" font-family="sans-serif" font-size="28" font-weight="800">SCAN TO CHECK IN &amp; SYNC CALENDAR</text>
  <text x="400" y="868" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="20">Get Live Raid Counters, Trade Valuation &amp; Event Reminders</text>
  <text x="400" y="950" text-anchor="middle" fill="#64748b" font-family="monospace" font-size="18">POWERED BY TRAINERDEX · iOS · ANDROID APK · WINDOWS</text>
</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-event-poster.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded printable Store QR Event Poster (.svg)!');
  };

  const whiteLabelEmbedCode = `<iframe
  src="${publicOrigin}/?league=${encodeURIComponent(leagueName)}&invite=${encodeURIComponent(leagueDiscord)}"
  title="${leagueName} — TrainerDex Portal"
  width="100%"
  height="760"
  style="border: 1px solid #1e293b; border-radius: 16px;"
  loading="lazy"
></iframe>`;

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(whiteLabelEmbedCode);
    setCopiedEmbed(true);
    showToast('White-label embed snippet copied!');
    setTimeout(() => setCopiedEmbed(false), 2500);
  };

  // Export actionable Markdown Monetization & App Launch Playbook
  const handleExportMonetizationPlaybook = () => {
    const md = `# TrainerDex — App Distribution & 4-Stream Monetization Playbook

## 1. Distribution Strategy (Zero-Friction + Zero Store Tax)
- **Android Direct APK + Google Play TWA**: Ship borderless Trusted Web Activity (\`build-trainerdex-android-apk.sh\`). Direct web checkout avoids the 15–30% mobile store cut.
- **iOS Home Screen / Web Clip**: Installable via Safari or \`.mobileconfig\` profile with full-screen standalone UX.
- **Windows 10/11 Desktop App**: Native Edge/Chrome App Mode (\`Install-TrainerDex-Windows.ps1\`) + Microsoft Store MSIX packaging.

## 2. Why We Upgraded from $1/mo to Smart 4-Stream Monetization
A flat $1/mo subscription loses ~33% to payment processing ($0.30 + 2.9% on Stripe). Replacing it with 4 complementary revenue streams drives **${economics.netMarginPct.toFixed(1)}% net margin**:

1. **Consumer Smart Tiers**:
   - **Free**: 24-Month Events (${eventsCount} active), Live PokeAPI Raid Counter Cards, Local Vault, 15 daily Gemini 4 Hydrogen credits.
   - **$0.99 Event Weekend Pass (48h)**: High-conversion impulse unlock for Community Days & Regionals.
   - **$3.99/mo or $29.99/yr Trainer Pro**: 100 daily AI credits, Deep Strategy mode, verified proof exports, zero sponsor banners.
2. **Local Game Store (LGS) B2B SaaS ($29/mo Starter · $79/mo Multi-Event Pro)**:
   - Self-serve sponsored event pinning + printable QR Check-In window posters.
   - Shops already spend $200–$500/mo on social ads; TrainerDex offers targeted local players for $29/mo.
3. **Collector Comps & Affiliate Links (Zero IP Risk)**:
   - Real-time TCGplayer, eBay Sold Comps, PSA Grading, and Tournament Gear affiliate links (${affiliateTag}).
4. **White-Label Discord & Regional League Portals ($49/mo)**:
   - Branded iframe portals for college clubs, Discord raid servers, and VGC leagues.

## 3. Projected Unit Economics (${simMau.toLocaleString()} MAU)
- **Monthly Gross Revenue (MRR)**: $${Math.round(economics.grossMrr).toLocaleString()}
- **Annual Run Rate (ARR)**: $${Math.round(economics.grossArr).toLocaleString()}
- **Gemini 4 Hydrogen AI + Infra Cost**: $${(economics.aiCost + economics.infraCost).toFixed(2)}/mo (85% 24h LRU cache hit rate)
- **Payment / Store Fees**: $${economics.paymentFees.toFixed(2)}/mo
- **Net Monthly Profit**: $${Math.round(economics.netMonthlyProfit).toLocaleString()}/mo ($${Math.round(economics.netAnnualProfit).toLocaleString()}/yr)
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trainerdex-monetization-playbook.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded Monetization & App Launch Playbook (.md)!');
  };

  const encodedQuery = encodeURIComponent(compQuery.trim() || 'Pokemon TCG');

  const tournamentGear = [
    {
      name: 'Dragon Shield Matte Dual Sleeves (100ct)',
      category: 'TCG Legal',
      price: '$11.99',
      commission: '~4–8% Affiliate',
      url: `https://www.amazon.com/s?k=${encodeURIComponent('Dragon Shield Matte Dual Sleeves 100ct')}&tag=${encodeURIComponent(affiliateTag)}`,
    },
    {
      name: 'Vault X 12-Pocket Exo-Tec Zip Binder',
      category: 'Collector Storage',
      price: '$32.99',
      commission: '~4–8% Affiliate',
      url: `https://www.amazon.com/s?k=${encodeURIComponent('Vault X 12 Pocket Zip Binder')}&tag=${encodeURIComponent(affiliateTag)}`,
    },
    {
      name: 'Anker 20,000mAh Fast Power Bank',
      category: 'Raid Day Battery',
      price: '$59.99',
      commission: '~4% Affiliate',
      url: `https://www.amazon.com/s?k=${encodeURIComponent('Anker 20000mAh Power Bank USB C')}&tag=${encodeURIComponent(affiliateTag)}`,
    },
    {
      name: 'Pokémon GO Plus + Auto-Catcher',
      category: 'GO Commuter',
      price: '$54.99',
      commission: '~3% Affiliate',
      url: `https://www.amazon.com/s?k=${encodeURIComponent('Pokemon GO Plus Plus')}&tag=${encodeURIComponent(affiliateTag)}`,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-20 lg:pb-8">
      {/* Studio Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
              4-Stream Commercialization Engine · Store-Ready App Architecture
            </p>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              Monetization &amp; App Launch Studio
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Turn TrainerDex into a high-margin multi-platform business: smart consumer passes that eliminate the $1 payment-fee trap, self-serve Local Game Store sponsorships with printable QR posters, collector comp affiliates, and white-label Discord league portals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenInstallHub}
              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-mono text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-yellow-400" />
              <span>APK / iOS / Windows Hub</span>
            </button>
            <button
              type="button"
              onClick={handleExportMonetizationPlaybook}
              className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export Business Playbook (.md)</span>
            </button>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 font-mono text-[11px]">
          {(
            [
              { id: 'pricing', label: 'Smart Pricing', icon: <CreditCard className="w-3.5 h-3.5" /> },
              { id: 'lgs', label: 'LGS B2B + QR', icon: <Store className="w-3.5 h-3.5" /> },
              { id: 'affiliate', label: 'Comps & Gear', icon: <Search className="w-3.5 h-3.5" /> },
              { id: 'whitelabel', label: 'White-Label', icon: <Code2 className="w-3.5 h-3.5" /> },
              { id: 'economics', label: 'Profit & Tax', icon: <BarChart3 className="w-3.5 h-3.5" /> },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-2.5 rounded-lg font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-yellow-400 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: SMART CONSUMER PRICING (FIXING THE $1 FEE TRAP)              */}
      {/* =================================================================== */}
      {activeTab === 'pricing' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-100">
                  Optimized Consumer Pricing Architecture
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  A $1/mo subscription loses 33% to Stripe fixed fees ($0.30 + 2.9%). Combining a $0.99 Event Weekend Pass with $3.99/mo ($29.99/yr) Trainer Pro lifts net revenue per subscriber by over 4.3x.
                </p>
              </div>
              {isSubscribed && (
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('cached_trainer_pro_subscription');
                    syncQuotaWithSubscriptionTier();
                    onCancelSubscription();
                    showToast('Switched back to Free Tier (15 daily AI credits).');
                  }}
                  className="px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-lg font-mono text-xs font-bold cursor-pointer shrink-0"
                >
                  Cancel Active Pro Pass
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tier 1: Event Weekend Pass ($0.99 One-Time) */}
              <div
                onClick={() => setBillingCycle('weekend')}
                className={`bg-slate-950 rounded-2xl p-5 border flex flex-col justify-between space-y-4 cursor-pointer transition ${
                  billingCycle === 'weekend' ? 'border-yellow-400' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-amber-400 font-bold uppercase">Impulse Micro-Pass</span>
                    <span className="text-slate-500">No Renewal</span>
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-100">Event Weekend Pass</h4>
                    <div className="flex items-baseline gap-1 mt-1 font-mono">
                      <span className="text-3xl font-black text-slate-100 tabular-nums">$0.99</span>
                      <span className="text-xs text-slate-400">/ 48 hours</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Built for Community Days, Raid Days &amp; Regional Championships—captures players who refuse monthly subscriptions.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-300 pt-1">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />100 Gemini 4 Credits for the weekend</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />Priority 5m/15m Raid Hour alarms</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />HD Collector Proof Card exports</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    handleActivateConsumerPlan('weekend');
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-slate-100 border border-slate-700 font-black text-xs rounded-xl transition cursor-pointer"
                >
                  Activate $0.99 Weekend Pass
                </button>
              </div>

              {/* Tier 2: Trainer Pro Monthly ($3.99/mo) */}
              <div
                onClick={() => setBillingCycle('monthly')}
                className={`bg-slate-950 rounded-2xl p-5 border flex flex-col justify-between space-y-4 cursor-pointer transition ${
                  billingCycle === 'monthly' ? 'border-yellow-400' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-sky-400 font-bold uppercase">Active Raider Tier</span>
                    <span className="text-emerald-400">~90% Net After Fees</span>
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-100">Trainer Pro Monthly</h4>
                    <div className="flex items-baseline gap-1 mt-1 font-mono">
                      <span className="text-3xl font-black text-slate-100 tabular-nums">$3.99</span>
                      <span className="text-xs text-slate-400">/ month</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Sweet-spot consumer subscription: low enough to feel effortless, high enough that payment processing doesn&apos;t destroy margins.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-300 pt-1">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />100 Daily Gemini 4 Deep Strategy queries</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />Unlimited Verified Vault proof cards</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />Ad-free experience across iOS, Android &amp; Windows</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    handleActivateConsumerPlan('monthly');
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-slate-100 border border-slate-700 font-black text-xs rounded-xl transition cursor-pointer"
                >
                  Activate $3.99 / mo Pro
                </button>
              </div>

              {/* Tier 3: Trainer Pro Annual ($29.99/yr - Best Margin) */}
              <div
                onClick={() => setBillingCycle('annual')}
                className={`bg-slate-950 rounded-2xl p-5 border-2 flex flex-col justify-between space-y-4 cursor-pointer transition ${
                  billingCycle === 'annual' ? 'border-yellow-400 shadow-lg shadow-yellow-500/10' : 'border-emerald-500/40'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-yellow-400 font-black uppercase">Best LTV · Save 37%</span>
                    <span className="text-emerald-400 font-bold">~96% Net After Fees</span>
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-100">Trainer Pro Annual</h4>
                    <div className="flex items-baseline gap-1 mt-1 font-mono">
                      <span className="text-3xl font-black text-yellow-400 tabular-nums">$29.99</span>
                      <span className="text-xs text-slate-400">/ year ($2.50/mo)</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Upfront annual cashflow funds marketing &amp; server hosting immediately while slashing Stripe fees to just 3.9%.
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-300 pt-1">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-yellow-400 shrink-0" />Everything in Trainer Pro Monthly</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-yellow-400 shrink-0" />24-Month auto-syncing .ICS calendar feeds</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-yellow-400 shrink-0" />Verified Pro Collector Seal on shared trade cards</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    handleActivateConsumerPlan('annual');
                  }}
                  className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition cursor-pointer shadow"
                >
                  {isSubscribed ? 'Renew / Upgrade to $29.99 Annual' : 'Unlock $29.99 / yr Trainer Pro'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: LOCAL GAME STORE (LGS) B2B SAAS + LIVE QR POSTER GENERATOR   */}
      {/* =================================================================== */}
      {activeTab === 'lgs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Self-Serve LGS Campaign Form (7 cols) */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-100">
                  Local Game Store (LGS) B2B Portal
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Card shops already pay $200+/mo on ads to fill tournament seats. Offer pinned event placement + instant printable QR check-in flyers for $29–$79/mo.
                </p>
              </div>
            </div>

            {/* B2B Tier Switch */}
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <button
                type="button"
                onClick={() => setLgsTier('starter')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  lgsTier === 'starter'
                    ? 'bg-yellow-400/10 border-yellow-400 text-slate-100'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span>LGS Starter</span>
                  <span className="text-yellow-400">$29/mo</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 font-sans">
                  4 pinned events/mo, verified shop badge &amp; printable QR posters.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setLgsTier('pro')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  lgsTier === 'pro'
                    ? 'bg-emerald-500/10 border-emerald-400 text-slate-100'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span>LGS Regional Pro</span>
                  <span className="text-emerald-400">$79/mo</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 font-sans">
                  Unlimited pinned tournaments, push alerts within 25 mi &amp; RSVP exports.
                </p>
              </button>
            </div>

            <form onSubmit={handlePublishLgsEvent} className="space-y-3 font-mono text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">Store / Organizer Name</label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={e => setStoreName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase block mb-1">City</label>
                    <input
                      type="text"
                      value={storeCity}
                      onChange={e => setStoreCity(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg px-2.5 py-2 text-slate-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase block mb-1">State</label>
                    <input
                      type="text"
                      maxLength={2}
                      value={storeState}
                      onChange={e => setStoreState(e.target.value.toUpperCase())}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg px-2.5 py-2 text-slate-100 uppercase outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">Featured Event Title</label>
                  <input
                    type="text"
                    required
                    value={eventTitle}
                    onChange={e => setEventTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">Format</label>
                  <select
                    value={eventPlatform}
                    onChange={e => setEventPlatform(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-100 outline-none"
                  >
                    <option value="TCG">Pokémon TCG</option>
                    <option value="Pokémon GO">Pokémon GO</option>
                    <option value="Console / VGC">Console / VGC</option>
                    <option value="Community Match">Trade Night</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase block mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={e => setEventDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 tabular-nums outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 pt-4 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={eventIsFree}
                    onChange={e => setEventIsFree(e.target.checked)}
                    className="accent-yellow-400"
                  />
                  <span>Free Entry / Open Play</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Pin Sponsored Store Event to Live Schedule ({lgsTier === 'pro' ? '$79/mo' : '$29/mo'})</span>
              </button>
            </form>
          </div>

          {/* Right: Live Printable QR Window Poster Preview (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-yellow-400 font-bold flex items-center gap-1.5">
                  <QrCode className="w-4 h-4" />
                  Live Printable Store Flyer
                </span>
                <span className="text-[10px] font-mono text-slate-400">Ready for Window / Discord</span>
              </div>

              <div className="bg-slate-950 border-2 border-yellow-400/70 rounded-2xl p-4 text-center space-y-3">
                <p className="text-[10px] font-mono text-yellow-400 tracking-widest uppercase font-bold">
                  Verified Store Event
                </p>
                <h4 className="text-base font-black text-slate-100 leading-tight">{storeName}</h4>
                <p className="text-[11px] font-mono text-slate-400">
                  {storeCity}, {storeState} · {eventPlatform} · {eventDate}
                </p>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs font-bold text-slate-100">
                  {eventTitle}
                </div>
                <div className="inline-block bg-white p-2.5 rounded-xl">
                  {flyerQrDataUrl ? (
                    <img src={flyerQrDataUrl} alt="Store Event Check-In QR" className="w-28 h-28" />
                  ) : (
                    <div className="w-28 h-28 bg-slate-200 animate-pulse" />
                  )}
                </div>
                <p className="text-[10px] font-mono text-emerald-400 font-bold">
                  SCAN FOR INSTANT CALENDAR SYNC &amp; RAID CHECK-IN
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadStoreFlyerSvg}
              className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-yellow-400 border border-yellow-400/40 font-mono font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Printable QR Poster (.svg)</span>
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: COLLECTOR COMPS & AFFILIATE REVENUE ENGINE                   */}
      {/* =================================================================== */}
      {activeTab === 'affiliate' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-100">
                Zero-IP-Risk Collector Price Comps &amp; Affiliate Links
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Monetize your Collection Vault &amp; Trade Ledger legally by routing collectors to live TCGplayer, eBay Sold Comps, PSA grading lookups, and tournament gear with your affiliate tag.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs shrink-0">
              <label className="text-slate-400">Your Affiliate Tag:</label>
              <input
                type="text"
                value={affiliateTag}
                onChange={e => handleSaveAffiliateTag(e.target.value)}
                className="w-36 bg-slate-950 border border-slate-700 focus:border-yellow-400 rounded-lg px-2.5 py-1.5 text-yellow-400 font-bold outline-none"
              />
            </div>
          </div>

          {/* Live Card / Item Comp Launcher */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <label className="text-[11px] font-mono uppercase text-slate-300 font-bold block">
              Live Card or Sealed Product Price Comp Launcher
            </label>
            <input
              type="text"
              value={compQuery}
              onChange={e => setCompQuery(e.target.value)}
              placeholder="e.g. Charizard ex 199/165, Prismatic Evolutions ETB, Umbreon VMAX"
              className="w-full bg-slate-900 border border-slate-800 focus:border-yellow-400 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-xs">
              <a
                href={`https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=${encodedQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-700 rounded-xl font-bold transition flex items-center justify-between"
              >
                <span>TCGplayer Live Market</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={`https://www.ebay.com/sch/i.html?_nkw=${encodedQuery}&LH_Complete=1&LH_Sold=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 rounded-xl font-bold transition flex items-center justify-between"
              >
                <span>eBay Sold Comps (EPN)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={`https://www.psacard.com/auctionprices/search?q=${encodedQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 rounded-xl font-bold transition flex items-center justify-between"
              >
                <span>PSA Graded Auction Prices</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Curated Tournament Gear */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {tournamentGear.map(item => (
              <div
                key={item.name}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-emerald-400 font-bold uppercase">{item.category}</span>
                    <span className="text-slate-300 font-bold tabular-nums">{item.price}</span>
                  </div>
                  <h4 className="text-xs font-extrabold text-slate-100 leading-snug">{item.name}</h4>
                  <p className="text-[11px] font-mono text-slate-500">{item.commission}</p>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-slate-200 border border-slate-700 rounded-lg font-mono text-[11px] font-bold transition flex items-center justify-center gap-1.5"
                >
                  <span>Open Partner Search</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: WHITE-LABEL DISCORD & REGIONAL LEAGUE PORTALS ($49/MO)       */}
      {/* =================================================================== */}
      {activeTab === 'whitelabel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-slate-100">
                White-Label Community &amp; League Licensing ($49/mo)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                License TrainerDex as a branded portal for large Pokémon GO Discord servers, college eSports clubs, and regional VGC/TCG circuits.
              </p>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[10px] text-slate-400 uppercase block mb-1">Community / League Name</label>
                <input
                  type="text"
                  value={leagueName}
                  onChange={e => setLeagueName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase block mb-1">Discord / Campfire Invite Link</label>
                <input
                  type="text"
                  value={leagueDiscord}
                  onChange={e => setLeagueDiscord(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-400 rounded-lg px-3 py-2 text-slate-100 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 uppercase block mb-1">Brand Accent Color</label>
                <div className="flex items-center gap-2">
                  {['#facc15', '#34d399', '#38bdf8', '#f472b6', '#fb923c'].map(hex => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setLeagueAccent(hex)}
                      className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                        leagueAccent === hex ? 'border-white scale-110' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select color ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 uppercase text-[10px]">Ready-to-Paste Website / Discord Portal Embed</span>
                <button
                  type="button"
                  onClick={handleCopyEmbed}
                  className="text-yellow-400 hover:text-yellow-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copiedEmbed ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmbed ? 'Copied' : 'Copy Embed Code'}</span>
                </button>
              </div>
              <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-300 overflow-x-auto">
                {whiteLabelEmbedCode}
              </pre>
            </div>
          </div>

          {/* Live Branded Portal Preview */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
                Live Branded League Preview
              </span>
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono uppercase text-slate-400">Official Community Companion</p>
                    <h4 className="text-lg font-black" style={{ color: leagueAccent }}>
                      {leagueName}
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-slate-300 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" />
                    {leagueDiscord}
                  </span>
                </div>
                <div className="p-4 space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2 font-mono text-center">
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Live Events</span>
                      <strong className="text-slate-100 text-sm tabular-nums">{eventsCount}</strong>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Raid Counters</span>
                      <strong className="text-emerald-400 text-sm">PokeAPI</strong>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">AI Coach</span>
                      <strong className="text-sky-300 text-sm">Gemini 4</strong>
                    </div>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    Every member of <strong className="text-slate-200">{leagueName}</strong> gets instant calendar sync, local verified vault sharing, and raid squad tools—installed on iOS, Android APK, and Windows with your group&apos;s branding.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 flex items-center justify-between">
              <span>White-Label Recurring License</span>
              <strong className="font-mono text-yellow-400">$49.00 / mo per community</strong>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: PROFIT, APP STORE TAX & MULTI-STREAM ECONOMICS SIMULATOR     */}
      {/* =================================================================== */}
      {activeTab === 'economics' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 font-mono">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-100 font-sans">
                Multi-Stream Profit &amp; App Store Tax Simulator
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Compare net profit across direct APK/PWA distribution (0% store tax) vs. Apple &amp; Google App Stores.
              </p>
            </div>

            {/* Channel Selector */}
            <div className="inline-flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px]">
              {(
                [
                  { id: 'direct-apk-web', label: 'Direct APK + Web (~4%)' },
                  { id: 'store-small-biz', label: 'App Store Small Biz (15%)' },
                  { id: 'store-standard', label: 'App Store Std (30%)' },
                ] as const
              ).map(ch => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setDistributionChannel(ch.id)}
                  className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    distributionChannel === ch.id
                      ? 'bg-yellow-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">Monthly Users</span>
                <strong className="text-yellow-400 tabular-nums">{simMau.toLocaleString()}</strong>
              </div>
              <input type="range" min={2000} max={200000} step={2000} value={simMau} onChange={e => setSimMau(Number(e.target.value))} className="w-full accent-yellow-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">Pro ($3.99) %</span>
                <strong className="text-emerald-400 tabular-nums">{simProPct.toFixed(1)}%</strong>
              </div>
              <input type="range" min={0.5} max={10} step={0.5} value={simProPct} onChange={e => setSimProPct(Number(e.target.value))} className="w-full accent-emerald-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">$0.99 Pass %</span>
                <strong className="text-amber-300 tabular-nums">{simWeekendPassPct.toFixed(1)}%</strong>
              </div>
              <input type="range" min={0} max={15} step={0.5} value={simWeekendPassPct} onChange={e => setSimWeekendPassPct(Number(e.target.value))} className="w-full accent-amber-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">LGS Stores</span>
                <strong className="text-sky-400 tabular-nums">{simLgsStores}</strong>
              </div>
              <input type="range" min={0} max={300} step={5} value={simLgsStores} onChange={e => setSimLgsStores(Number(e.target.value))} className="w-full accent-sky-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">White-Label</span>
                <strong className="text-purple-300 tabular-nums">{simWhiteLabelLeagues}</strong>
              </div>
              <input type="range" min={0} max={100} step={2} value={simWhiteLabelLeagues} onChange={e => setSimWhiteLabelLeagues(Number(e.target.value))} className="w-full accent-purple-400 cursor-pointer" />
            </div>
          </div>

          {/* KPI Summary Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase block">Monthly Revenue (MRR)</span>
              <span className="text-xl font-black text-slate-100 tabular-nums">
                ${Math.round(economics.grossMrr).toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5 tabular-nums">
                ARR: ${Math.round(economics.grossArr).toLocaleString()}
              </span>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase block">AI + Infra + Fees</span>
              <span className="text-xl font-black text-rose-300 tabular-nums">
                ${Math.round(economics.totalCosts).toLocaleString()}/mo
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5 tabular-nums">
                Gemini 4 Cost: ${economics.aiCost.toFixed(2)}
              </span>
            </div>

            <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-xl">
              <span className="text-[10px] text-emerald-300 uppercase block">Net Monthly Profit</span>
              <span className="text-xl font-black text-emerald-400 tabular-nums">
                +${Math.round(economics.netMonthlyProfit).toLocaleString()}
              </span>
              <span className="text-[10px] text-emerald-300/80 block mt-0.5 tabular-nums">
                {economics.netMarginPct.toFixed(1)}% Net Margin
              </span>
            </div>

            <div className="p-4 bg-slate-950 border border-yellow-400/30 rounded-xl">
              <span className="text-[10px] text-yellow-400 uppercase block">Saved vs 30% Store Tax</span>
              <span className="text-xl font-black text-yellow-300 tabular-nums">
                +${Math.round(economics.savedVsStoreTax).toLocaleString()}/mo
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Direct APK / PWA Advantage
              </span>
            </div>
          </div>

          {/* Revenue Mix Breakdown */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-500 block">Pro Subs</span>
              <strong className="text-slate-100 tabular-nums">${Math.round(economics.consumerSubMrr).toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">Weekend Passes</span>
              <strong className="text-amber-300 tabular-nums">${Math.round(economics.weekendPassMrr).toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">LGS B2B SaaS</span>
              <strong className="text-sky-300 tabular-nums">${Math.round(economics.lgsB2bMrr).toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">White-Label</span>
              <strong className="text-purple-300 tabular-nums">${Math.round(economics.whiteLabelMrr).toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">Comps &amp; Gear</span>
              <strong className="text-emerald-300 tabular-nums">${Math.round(economics.affiliateMrr).toLocaleString()}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
