import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Smartphone,
  Download,
  Share2,
  Check,
  Copy,
  ExternalLink,
  Calendar as CalendarIcon,
  ShieldCheck,
  Zap,
  WifiOff,
  QrCode,
  PlusSquare,
  Layers,
  Compass,
  CheckCircle2,
  X,
  Apple,
  Monitor,
  Globe,
  Terminal,
  Package
} from 'lucide-react';

interface PokeEvent {
  id: string;
  name: string;
  platform: 'Pokémon GO' | 'TCG' | 'Console / VGC' | 'Community Match';
  venue: string;
  date: string;
  start_time: string;
  end_time: string;
  is_free: boolean;
  admission_cost: number;
  details: string;
  featured?: boolean;
  curatorId: string;
  highlights: string[];
  lat?: number;
  lng?: number;
}

interface MobileDownloadHubProps {
  events: PokeEvent[];
  bookmarks: string[];
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallPWA: () => void;
  onClose?: () => void;
  showToast: (msg: string) => void;
}

export function MobileDownloadHub({
  events,
  bookmarks,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallPWA,
  onClose,
  showToast,
}: MobileDownloadHubProps) {
  const [activeSubTab, setActiveSubTab] = useState<'install' | 'android' | 'ios' | 'windows' | 'calendar' | 'qr'>('install');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [deviceInfo, setDeviceInfo] = useState<{ os: string; browser: string; isMobile: boolean }>({
    os: 'Unknown',
    browser: 'Unknown',
    isMobile: false,
  });

  // Android APK / TWA Package Configurator States
  const [packageName, setPackageName] = useState<string>('com.trainerdex.app');
  const [sha256Fingerprint, setSha256Fingerprint] = useState<string>(
    '14:6D:E9:83:C5:73:06:50:D8:EE:B9:95:2F:34:FC:64:16:A0:83:42:E6:1D:BE:A8:8A:04:96:B2:3F:CF:44:E5'
  );
  const [appName, setAppName] = useState<string>('TrainerDex');
  const [customHost, setCustomHost] = useState<string>('');

  const getPublicOrigin = () => {
    if (customHost.trim()) {
      const trimmed = customHost.trim().replace(/\/+$/, '');
      return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    }
    if (typeof window !== 'undefined') {
      return window.location.origin.replace('ais-dev-', 'ais-pre-');
    }
    return 'https://ais-pre-pxj3hqoelqowhbyh6wgs7b-611030869387.us-east1.run.app';
  };

  const getPublicHost = () => {
    return getPublicOrigin().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  };

  const getPublicUrl = () => {
    if (customHost.trim()) return getPublicOrigin();
    if (typeof window !== 'undefined') {
      return window.location.href.replace('ais-dev-', 'ais-pre-');
    }
    return 'https://ais-pre-pxj3hqoelqowhbyh6wgs7b-611030869387.us-east1.run.app';
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const publicLink = getPublicUrl();
    setCurrentUrl(publicLink);

    const ua = navigator.userAgent;
    let os = 'Desktop';
    if (/android/i.test(ua)) os = 'Android';
    else if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) os = 'iOS';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let browser = 'Browser';
    if (/Edg/i.test(ua)) browser = 'Edge';
    else if (/Chrome/i.test(ua) && !/OPR/i.test(ua)) browser = 'Chrome';
    else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
    else if (/Firefox/i.test(ua)) browser = 'Firefox';

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    setDeviceInfo({ os, browser, isMobile });

    if (os === 'iOS') setActiveSubTab('ios');
    else if (os === 'Android') setActiveSubTab('android');
    else if (os === 'Windows') setActiveSubTab('windows');

    QRCode.toDataURL(publicLink, {
      width: 260,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    })
      .then(setQrCodeDataUrl)
      .catch(() => {});
  }, [customHost]);

  const triggerDownloadUrl = (url: string, label: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Downloading ${label}...`);
  };

  const downloadJsonFile = (filename: string, data: unknown, toastLabel: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(toastLabel);
  };

  const downloadTwaManifest = () => {
    const origin = getPublicOrigin();
    downloadJsonFile(
      'twa-manifest.json',
      {
        packageId: packageName.trim(),
        host: getPublicHost(),
        name: appName.trim(),
        shortName: appName.trim(),
        themeColor: '#111113',
        backgroundColor: '#111113',
        startUrl: '/',
        iconUrl: `${origin}/pwa-512x512.png`,
        maskableIconUrl: `${origin}/pwa-maskable-512x512.png`,
        aiBackend: 'gemini-4-hydrogen',
      },
      'Downloaded Android TWA/APK manifest (twa-manifest.json)'
    );
  };

  const downloadAssetLinks = () => {
    downloadJsonFile(
      'assetlinks.json',
      [
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: packageName.trim(),
            sha256_cert_fingerprints: [sha256Fingerprint.trim().toUpperCase()],
          },
        },
      ],
      'Downloaded Android Digital Asset Links (assetlinks.json)'
    );
  };

  const downloadWindowsMsixManifest = () => {
    const origin = getPublicOrigin();
    downloadJsonFile(
      'windows-msix-config.json',
      {
        name: appName.trim(),
        packageId: 'TrainerDex.DesktopApp',
        url: origin,
        manifestUrl: `${origin}/manifest.webmanifest`,
        version: '3.0.0.0',
        classicPackage: { generate: true, version: '3.0.0.0' },
        edgeHtml: false,
        aiBackend: 'gemini-4-hydrogen',
      },
      'Downloaded Windows Store MSIX configuration (windows-msix-config.json)'
    );
  };

  const handleCopyLink = () => {
    if (navigator?.clipboard && currentUrl) {
      navigator.clipboard.writeText(currentUrl);
      setCopiedLink(true);
      showToast('App URL copied to clipboard.');
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TrainerDex — Event Tracker & Gemini 4 Companion',
          text: 'Install TrainerDex on iOS, Android, or Windows for offline raid schedules, PokeAPI counters, and Gemini 4 coaching.',
          url: currentUrl,
        });
      } catch {
        // User dismissed share sheet
      }
    } else {
      handleCopyLink();
    }
  };

  // RFC 5545 .ics export
  const formatDateToIcs = (dateStr: string, timeStr: string) => {
    const [year, month, day] = dateStr.split('-');
    const [hour, min] = (timeStr || '10:00').split(':');
    return `${year}${month}${day}T${hour}${min}00`;
  };

  const escapeIcs = (text: string) =>
    (text || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');

  const downloadCalendarIcs = (onlyWatchlist = false) => {
    const listToExport = onlyWatchlist ? events.filter(e => bookmarks.includes(e.id)) : events;
    if (listToExport.length === 0) {
      showToast('No events found to export.');
      return;
    }

    const calTitle = onlyWatchlist ? 'TrainerDex - My Watchlist' : 'TrainerDex - 24-Month Events';
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TrainerDex//Event Tracker//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${escapeIcs(calTitle)}`,
      'X-WR-TIMEZONE:America/Detroit',
    ];

    listToExport.forEach(evt => {
      const dtStart = formatDateToIcs(evt.date, evt.start_time);
      const dtEnd = formatDateToIcs(evt.date, evt.end_time);
      const summary = escapeIcs(`[TrainerDex] ${evt.name}`);
      const location = escapeIcs(evt.venue);
      const description = escapeIcs(
        `${evt.details}\n\nCategory: ${evt.platform}\nAdmission: ${evt.is_free ? 'FREE' : `$${evt.admission_cost.toFixed(2)}`}\nHighlights: ${evt.highlights.join(', ')}`
      );

      lines.push(
        'BEGIN:VEVENT',
        `UID:trainer-${evt.id}-${evt.date}@trainerdex`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${summary}`,
        `LOCATION:${location}`,
        `DESCRIPTION:${description}`,
        'STATUS:CONFIRMED',
        'BEGIN:VALARM',
        'TRIGGER:-PT30M',
        'ACTION:DISPLAY',
        `DESCRIPTION:Reminder: ${summary} starts in 30 minutes`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = onlyWatchlist ? 'trainerdex-watchlist.ics' : 'trainerdex-all-events.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${listToExport.length} events to .ics calendar file.`);
  };

  const downloadOfflinePack = () => {
    downloadJsonFile(
      `trainerdex-offline-pack-${new Date().toISOString().split('T')[0]}.json`,
      {
        app: 'TrainerDex',
        version: '3.0.0',
        aiModel: 'gemini-4-hydrogen',
        exportedAt: new Date().toISOString(),
        eventsCount: events.length,
        events,
      },
      'Downloaded offline event database snapshot.'
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 md:p-6 rounded-2xl shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-yellow-400 font-bold">
              Cross-Platform Install Hub · Android APK · iOS · Windows Desktop
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
              Download &amp; Install TrainerDex
            </h2>
            <p className="text-xs md:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Install TrainerDex across Android (APK / TWA), iOS (iPhone &amp; iPad), and Windows 10/11 Desktop. Every installed platform connects directly to the Gemini 4 Hydrogen strategist, live PokeAPI raid counters, and offline 24-month event calendar.
            </p>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-950 border border-slate-800 transition cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Device & Environment Summary */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-yellow-400" />
            <span>
              Detected Device: <strong className="text-slate-100">{deviceInfo.os}</strong> ({deviceInfo.browser})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span>Status:</span>
            <strong className={isInstalled ? 'text-emerald-400' : isInstallable ? 'text-yellow-400' : 'text-slate-200'}>
              {isInstalled
                ? 'Standalone App Active'
                : isInstallable
                ? '1-Click Direct Install Ready'
                : isIOS
                ? 'iOS Safari Profile & Home Screen Ready'
                : 'Installer Downloads Ready'}
            </strong>
          </div>
        </div>
      </div>

      {/* 6-Tab Platform Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 font-mono text-[11px]">
        {(
          [
            { id: 'install', label: 'All Platforms', icon: <Zap className="w-3.5 h-3.5" /> },
            { id: 'android', label: 'Android APK', icon: <Smartphone className="w-3.5 h-3.5" /> },
            { id: 'ios', label: 'iPhone / iOS', icon: <Apple className="w-3.5 h-3.5" /> },
            { id: 'windows', label: 'Windows PC', icon: <Monitor className="w-3.5 h-3.5" /> },
            { id: 'calendar', label: 'Calendar .ICS', icon: <CalendarIcon className="w-3.5 h-3.5" /> },
            { id: 'qr', label: 'Scan QR', icon: <QrCode className="w-3.5 h-3.5" /> },
          ] as const
        ).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-2.5 py-2.5 rounded-lg font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: ALL 3 PLATFORMS OVERVIEW & QUICK INSTALL */}
      {activeSubTab === 'install' && (
        <div className="space-y-5">
          {/* 3-Platform Direct Action Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Android APK Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Smartphone className="w-6 h-6 text-emerald-400" />
                  <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">Android 8+</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-100">Android APK &amp; Chrome App</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Install directly via 1-tap Chrome PWA or export the signed Bubblewrap APK build kit for sideloading and Google Play.
                </p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerDownloadUrl(
                      `/api/download/android-apk-kit?packageId=${encodeURIComponent(packageName)}`,
                      'Android APK Build Script'
                    )
                  }
                  className="w-full py-2.5 px-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Android APK Kit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('android')}
                  className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-mono text-[11px] font-bold rounded-xl transition cursor-pointer"
                >
                  Open Android APK Setup →
                </button>
              </div>
            </div>

            {/* iOS Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Apple className="w-6 h-6 text-slate-100" />
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase">iOS 15+ / iPadOS</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-100">iPhone &amp; iPad Installer</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Install via the signed iOS Web Clip `.mobileconfig` profile or Safari Add to Home Screen for full-screen standalone launch.
                </p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => triggerDownloadUrl('/api/download/ios-webclip', 'iOS Web Clip Profile')}
                  className="w-full py-2.5 px-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download iOS App Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('ios')}
                  className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-mono text-[11px] font-bold rounded-xl transition cursor-pointer"
                >
                  Open iOS Setup Guide →
                </button>
              </div>
            </div>

            {/* Windows Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Monitor className="w-6 h-6 text-blue-400" />
                  <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">Windows 10 / 11</span>
                </div>
                <h3 className="text-base font-extrabold text-slate-100">Windows Desktop App</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Install a dedicated desktop window pinned to your Windows Start Menu &amp; Taskbar, or export the Microsoft Store MSIX config.
                </p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => triggerDownloadUrl('/api/download/windows-installer', 'Windows Desktop Installer')}
                  className="w-full py-2.5 px-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Windows Installer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('windows')}
                  className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-mono text-[11px] font-bold rounded-xl transition cursor-pointer"
                >
                  Open Windows Setup →
                </button>
              </div>
            </div>
          </div>

          {/* Instant 1-Tap Browser Install + Core Offline Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-100">Instant Browser Install</h4>
              {isInstalled ? (
                <div className="p-3.5 bg-emerald-950/40 border border-emerald-500/30 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300 font-mono">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>TrainerDex is installed and running in standalone mode.</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={onInstallPWA}
                  className="w-full py-3 px-4 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install Now to This Device</span>
                </button>
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Use one of the 3 platform downloaders above (Android APK, iOS Profile, or Windows Installer) or scan the QR code from your phone.
                </p>
              )}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-800">
                <span>AI Engine: Gemini 4 Hydrogen</span>
                <span>Offline Size: ~2.4 MB</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <WifiOff className="w-4 h-4 text-emerald-400" />
                <p className="font-bold text-slate-200">Offline Ready</p>
                <p className="text-[11px] text-slate-400">Cached 24-month events and calculators</p>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <Compass className="w-4 h-4 text-yellow-400" />
                <p className="font-bold text-slate-200">Live Raid Radar</p>
                <p className="text-[11px] text-slate-400">PokeAPI counters &amp; Hundo CP lookup</p>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <Layers className="w-4 h-4 text-sky-400" />
                <p className="font-bold text-slate-200">Local Vault</p>
                <p className="text-[11px] text-slate-400">On-device proof &amp; collection storage</p>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <p className="font-bold text-slate-200">Shared AI Sync</p>
                <p className="text-[11px] text-slate-400">Gemini 4 backend across all 3 platforms</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ANDROID APK & GOOGLE PLAY TWA */}
      {activeSubTab === 'android' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Android APK Download &amp; Play Store TWA Kit</h3>
                <p className="text-xs text-slate-400">
                  Install instantly on Android Chrome or build a signed `.apk` / `.aab` package for sideloading and Play Console.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerDownloadUrl(
                  `/api/download/android-apk-kit?packageId=${encodeURIComponent(packageName)}`,
                  'Android APK Build Script'
                )
              }
              className="py-2.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Package className="w-4 h-4" />
              <span>Download APK Builder (.sh)</span>
            </button>
          </div>

          {/* Step-by-step Android Install */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-xs font-mono font-black text-yellow-400">01. Direct Chrome Install</span>
              <h4 className="text-sm font-bold text-slate-100">1-Tap Android Home Screen</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Open this URL in Chrome on Android, tap the menu (⋮), and choose <strong className="text-slate-200">Install app</strong> to generate a native WebAPK launcher immediately.
              </p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-xs font-mono font-black text-yellow-400">02. Sideloadable APK</span>
              <h4 className="text-sm font-bold text-slate-100">Run Bubblewrap APK Script</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Run <code className="text-emerald-400">bash build-trainerdex-android-apk.sh</code> on your computer to compile <code className="text-slate-200">app-release-signed.apk</code> pointing to the Gemini 4 server.
              </p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <span className="text-xs font-mono font-black text-yellow-400">03. Digital Asset Links</span>
              <h4 className="text-sm font-bold text-slate-100">Borderless Native Mode</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Includes <code className="text-yellow-400">/.well-known/assetlinks.json</code> verification so the browser bar disappears completely inside the Android APK.
              </p>
            </div>
          </div>

          {/* APK & TWA Configurator */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-200 font-bold uppercase text-[11px]">Android APK / TWA Package Settings</span>
              <span className="text-[11px] text-emerald-400 truncate max-w-xs">{getPublicOrigin()}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Android Package ID</label>
                <input
                  type="text"
                  value={packageName}
                  onChange={e => setPackageName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-yellow-400"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">App Launcher Name</label>
                <input
                  type="text"
                  value={appName}
                  onChange={e => setAppName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-yellow-400"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Custom Production Host (Optional)</label>
                <input
                  type="text"
                  placeholder="app.trainerdex.com"
                  value={customHost}
                  onChange={e => setCustomHost(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-yellow-400"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Signing Key SHA-256 Fingerprint</label>
              <input
                type="text"
                value={sha256Fingerprint}
                onChange={e => setSha256Fingerprint(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-[11px] text-slate-300 outline-none focus:border-yellow-400"
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={downloadTwaManifest}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-yellow-400" />
                <span>Download twa-manifest.json</span>
              </button>
              <button
                type="button"
                onClick={downloadAssetLinks}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download assetlinks.json</span>
              </button>
              {isInstallable && (
                <button
                  type="button"
                  onClick={onInstallPWA}
                  className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 rounded-lg font-black transition cursor-pointer"
                >
                  Install WebAPK Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: iOS iPHONE & iPAD */}
      {activeSubTab === 'ios' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100">
                <Apple className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Install on iPhone &amp; iPad (iOS)</h3>
                <p className="text-xs text-slate-400">
                  Use the downloadable iOS Web Clip profile or Safari Add to Home Screen for full-screen native behavior.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => triggerDownloadUrl('/api/download/ios-webclip', 'TrainerDex-iOS.mobileconfig')}
              className="py-2.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download .mobileconfig Profile</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2.5">
              <span className="text-xs font-mono font-black text-yellow-400">01. Open in Safari</span>
              <h4 className="text-sm font-bold text-slate-100">Tap the Share Icon</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Open TrainerDex in Safari on your iPhone or iPad and tap the <strong className="text-slate-200">Share</strong> button at the bottom toolbar.
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                <Share2 className="w-3.5 h-3.5 text-yellow-400" />
                <span>Safari Share Sheet</span>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2.5">
              <span className="text-xs font-mono font-black text-yellow-400">02. Add to Home Screen</span>
              <h4 className="text-sm font-bold text-slate-100">Create Standalone App</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Scroll down and select <strong className="text-slate-200">Add to Home Screen</strong>. Or open the downloaded <code className="text-yellow-400">.mobileconfig</code> in Settings → VPN &amp; Device Management.
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                <PlusSquare className="w-3.5 h-3.5 text-yellow-400" />
                <span>Full-Screen Web Clip</span>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2.5">
              <span className="text-xs font-mono font-black text-yellow-400">03. Launch Offline</span>
              <h4 className="text-sm font-bold text-slate-100">Confirm &amp; Open</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tap <strong className="text-slate-200">Add</strong>. TrainerDex launches without Safari chrome and keeps your Collection Vault and AI strategist ready.
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                <Check className="w-3.5 h-3.5" />
                <span>iOS Ready</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/apple-touch-icon.png"
                alt="TrainerDex iOS Icon"
                className="w-14 h-14 rounded-2xl border border-slate-700 bg-[#111113]"
              />
              <div>
                <h5 className="font-bold text-sm text-slate-100">Safari App URL</h5>
                <p className="text-xs font-mono text-slate-400 truncate max-w-md">{currentUrl}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="py-2 px-4 bg-slate-900 hover:bg-slate-800 text-yellow-400 text-xs font-mono font-bold rounded-xl border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Copied' : 'Copy Safari URL'}</span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: WINDOWS 10 / 11 DESKTOP INSTALLER */}
      {activeSubTab === 'windows' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-blue-400">
                <Monitor className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Windows 10 &amp; 11 Desktop Installer</h3>
                <p className="text-xs text-slate-400">
                  Run TrainerDex as a dedicated Windows desktop window pinned to Start Menu &amp; Taskbar with full Gemini 4 access.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => triggerDownloadUrl('/api/download/windows-installer', 'Install-TrainerDex-Windows.ps1')}
              className="py-2.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Windows Installer (.ps1)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
              <span className="text-xs font-mono font-black text-blue-400">Option A · Edge / Chrome</span>
              <h4 className="text-sm font-bold text-slate-100">1-Click Address Bar Install</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Click the <strong className="text-slate-200">Install App</strong> icon on the right side of the Microsoft Edge or Google Chrome address bar to pin TrainerDex to your Windows Taskbar.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
              <span className="text-xs font-mono font-black text-blue-400">Option B · Automated Script</span>
              <h4 className="text-sm font-bold text-slate-100">PowerShell Desktop Shortcut</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Right-click <code className="text-yellow-400">Install-TrainerDex-Windows.ps1</code> and select <strong className="text-slate-200">Run with PowerShell</strong> to automatically add Desktop &amp; Start Menu launchers.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
              <span className="text-xs font-mono font-black text-blue-400">Option C · Microsoft Store</span>
              <h4 className="text-sm font-bold text-slate-100">MSIX Package Export</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Export the MSIX manifest below and package via PWABuilder for direct Microsoft Store distribution on Windows 10/11.
              </p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2.5 text-slate-300">
              <Terminal className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Supports Edge App Mode, Chrome Desktop PWA, and Windows 11 MSIX packaging.</span>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={downloadWindowsMsixManifest}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span>Export MSIX Config (.json)</span>
              </button>
              {isInstallable && (
                <button
                  type="button"
                  onClick={onInstallPWA}
                  className="px-4 py-2 bg-blue-400 hover:bg-blue-300 text-slate-950 rounded-lg font-black transition cursor-pointer"
                >
                  Install Desktop App Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: UNIVERSAL CALENDAR .ICS & OFFLINE PACK */}
      {activeSubTab === 'calendar' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-100">Universal Calendar Sync (.ICS) &amp; Offline Backup</h3>
            <p className="text-xs text-slate-400 mt-1">
              Works across Apple iOS Calendar, Google Calendar on Android, and Microsoft Outlook on Windows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100">Full 24-Month Schedule</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Export all {events.length} upcoming tournaments, raid hours, and community days with 30-minute alarms.
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadCalendarIcs(false)}
                className="w-full py-2.5 px-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download All Events (.ics)</span>
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100">My Bookmarked Watchlist</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Export only your {bookmarks.length} bookmarked events to keep your personal calendar clutter-free.
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadCalendarIcs(true)}
                className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-yellow-400" />
                <span>Download Watchlist (.ics)</span>
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100">Offline Event Snapshot</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Save a portable JSON archive of all active events for archival or cross-device transfer.
                </p>
              </div>
              <button
                type="button"
                onClick={downloadOfflinePack}
                className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Download .JSON Pack</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: SCAN QR CODE */}
      {activeSubTab === 'qr' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 shadow-xl">
          <div className="bg-white p-4 rounded-2xl shadow-lg shrink-0">
            {qrCodeDataUrl ? (
              <img src={qrCodeDataUrl} alt="TrainerDex QR Code" className="w-48 h-48" />
            ) : (
              <div className="w-48 h-48 bg-slate-200 animate-pulse rounded-lg" />
            )}
          </div>
          <div className="space-y-3 flex-1">
            <h3 className="text-lg font-bold text-slate-100">Scan to Open on iOS or Android</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Point your iPhone or Android camera at this QR code to open the public TrainerDex app immediately without typing the URL.
            </p>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 font-mono text-xs">
              <span className="text-emerald-300 truncate select-all">{currentUrl}</span>
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-yellow-400 shrink-0 flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5" />
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Link Copied' : 'Copy Public URL'}</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Link</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
