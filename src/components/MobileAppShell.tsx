import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Target,
  ShieldCheck,
  TrendingUp,
  Smartphone,
  WifiOff
} from 'lucide-react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-mono font-bold text-slate-950 shadow-xl"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Using cached events, vault &amp; local strategy tables</span>
    </div>
  );
};

interface MobileBottomNavProps {
  activeTab: string;
  onSelectTab: (tab: 'all' | 'gameplay' | 'vault' | 'monetize' | 'download') => void;
  bookmarksCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  bookmarksCount,
}) => {
  const items: Array<{
    id: 'all' | 'gameplay' | 'vault' | 'monetize' | 'download';
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'all', label: 'Events', icon: <Calendar className="w-5 h-5" />, badge: bookmarksCount > 0 ? bookmarksCount : undefined },
    { id: 'gameplay', label: 'Raid AI', icon: <Target className="w-5 h-5" /> },
    { id: 'vault', label: 'Vault', icon: <ShieldCheck className="w-5 h-5" /> },
    { id: 'monetize', label: 'Revenue', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'download', label: 'Get App', icon: <Smartphone className="w-5 h-5" /> },
  ];

  return (
    <nav
      aria-label="Mobile App Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#111113]/95 backdrop-blur-md border-t border-slate-800 px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {items.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 relative transition cursor-pointer ${
                isActive ? 'text-yellow-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-yellow-400 rounded-full" />
              )}
              <span className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-yellow-400 text-slate-950 font-mono text-[9px] font-black flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-mono font-bold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
