import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Timer, Zap, Radio, CheckCircle2, Flame, Bell } from 'lucide-react';

export interface LiveCountdownClockProps {
  date: string; // "YYYY-MM-DD"
  startTime: string; // "HH:MM" (e.g. "10:00", "14:30")
  endTime?: string; // "HH:MM" (e.g. "17:00")
  variant?: 'row' | 'detailed' | 'badge';
  className?: string;
  showIcon?: boolean;
  onQuickAlarm?: (minutes: number) => void;
  hasAlarmActive?: boolean;
}

interface CountdownState {
  status: 'upcoming' | 'live' | 'ended';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSecondsRemaining: number;
  formattedTargetTime: string;
}

export const LiveCountdownClock: React.FC<LiveCountdownClockProps> = ({
  date,
  startTime,
  endTime,
  variant = 'row',
  className = '',
  showIcon = true,
  onQuickAlarm,
  hasAlarmActive = false,
}) => {
  // Parse event start and end timestamps safely
  const { startTimestamp, endTimestamp, formattedTargetTime } = useMemo(() => {
    if (!date) {
      const now = new Date();
      return { 
        startTimestamp: now.getTime(), 
        endTimestamp: now.getTime() + 7200000,
        formattedTargetTime: '' 
      };
    }

    try {
      const [year, month, day] = date.split('-').map(Number);
      
      // Parse start time (default to 10:00 AM if invalid)
      let sHour = 10;
      let sMin = 0;
      if (startTime && startTime.includes(':')) {
        const parts = startTime.split(':').map(Number);
        sHour = isNaN(parts[0]) ? 10 : parts[0];
        sMin = isNaN(parts[1]) ? 0 : parts[1];
      }

      const start = new Date(year, (month || 1) - 1, day || 1, sHour, sMin, 0);

      // Parse end time (default to start + 3 hours if not provided)
      let eHour = sHour + 3;
      let eMin = sMin;
      if (endTime && endTime.includes(':')) {
        const parts = endTime.split(':').map(Number);
        eHour = isNaN(parts[0]) ? sHour + 3 : parts[0];
        eMin = isNaN(parts[1]) ? sMin : parts[1];
      }

      const end = new Date(year, (month || 1) - 1, day || 1, eHour, eMin, 0);
      
      // If end time is before or equal to start (e.g., midnight crossover), roll forward 1 day
      if (end.getTime() <= start.getTime()) {
        end.setDate(end.getDate() + 1);
      }

      const timeFormatter = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });

      return {
        startTimestamp: start.getTime(),
        endTimestamp: end.getTime(),
        formattedTargetTime: timeFormatter.format(start)
      };
    } catch {
      const fallback = Date.now() + 86400000;
      return {
        startTimestamp: fallback,
        endTimestamp: fallback + 7200000,
        formattedTargetTime: 'Scheduled Date'
      };
    }
  }, [date, startTime, endTime]);

  // Real-time state updated every second
  const calculateCountdown = (): CountdownState => {
    const now = Date.now();
    const msToStart = startTimestamp - now;
    const msToEnd = endTimestamp - now;

    if (msToStart > 0) {
      // Event is upcoming: count down to start
      const totalSec = Math.floor(msToStart / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      return {
        status: 'upcoming',
        days,
        hours,
        minutes,
        seconds,
        totalSecondsRemaining: totalSec,
        formattedTargetTime
      };
    } else if (msToEnd > 0) {
      // Event is currently live: count down to conclusion
      const totalSec = Math.floor(msToEnd / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      return {
        status: 'live',
        days,
        hours,
        minutes,
        seconds,
        totalSecondsRemaining: totalSec,
        formattedTargetTime
      };
    } else {
      // Event has ended
      return {
        status: 'ended',
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalSecondsRemaining: 0,
        formattedTargetTime
      };
    }
  };

  const [countdown, setCountdown] = useState<CountdownState>(calculateCountdown);

  useEffect(() => {
    // Initial sync
    setCountdown(calculateCountdown());

    // Update in real-time precisely once every second
    const intervalId = window.setInterval(() => {
      setCountdown(calculateCountdown());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [startTimestamp, endTimestamp]);

  const pad = (n: number) => String(n).padStart(2, '0');

  // Urgency classifications for upcoming events
  const isUrgent = countdown.status === 'upcoming' && countdown.totalSecondsRemaining < 3600; // < 1 hour
  const isToday = countdown.status === 'upcoming' && countdown.totalSecondsRemaining < 86400; // < 24 hours

  // ==========================================
  // VARIANT 1: DETAILED (for modals / drawers)
  // ==========================================
  if (variant === 'detailed') {
    if (countdown.status === 'ended') {
      return (
        <div className={`p-4 bg-slate-950/70 border border-slate-800/80 rounded-2xl flex items-center justify-between text-xs font-mono text-slate-500 ${className}`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-600" />
            <span className="font-bold tracking-wider uppercase">Event Concluded</span>
          </div>
          <span className="text-[11px] opacity-70">Finished on schedule</span>
        </div>
      );
    }

    if (countdown.status === 'live') {
      return (
        <div className={`p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-2xl space-y-2.5 ${className}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE NOW • IN PROGRESS
              </span>
            </div>
            <span className="text-[11px] font-mono text-emerald-300/80">Active Window</span>
          </div>

          <div className="flex items-center justify-center gap-2 font-mono tabular-nums text-slate-100">
            <div className="flex flex-col items-center bg-slate-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/30 min-w-[54px]">
              <span className="text-xl font-black text-emerald-400">{pad(countdown.hours)}</span>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">HRS</span>
            </div>
            <span className="text-emerald-500/60 font-bold text-lg animate-pulse">:</span>
            <div className="flex flex-col items-center bg-slate-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/30 min-w-[54px]">
              <span className="text-xl font-black text-emerald-400">{pad(countdown.minutes)}</span>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">MIN</span>
            </div>
            <span className="text-emerald-500/60 font-bold text-lg animate-pulse">:</span>
            <div className="flex flex-col items-center bg-slate-950/80 px-3 py-1.5 rounded-xl border border-emerald-500/30 min-w-[54px]">
              <span className="text-xl font-black text-emerald-400">{pad(countdown.seconds)}</span>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">SEC</span>
            </div>
          </div>
          <p className="text-[10px] text-center text-emerald-200/70 font-mono">
            Time remaining until event concludes
          </p>
        </div>
      );
    }

    // Upcoming Detailed
    return (
      <div className={`p-4 rounded-2xl border transition-all ${
        isUrgent 
          ? 'bg-amber-950/30 border-amber-500/50 shadow-lg shadow-amber-500/10' 
          : isToday 
          ? 'bg-yellow-950/20 border-yellow-500/30' 
          : 'bg-slate-950/80 border-slate-800'
      } ${className}`}>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold">
            {isUrgent ? (
              <span className="text-amber-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 animate-bounce" /> STARTS IN LESS THAN AN HOUR
              </span>
            ) : isToday ? (
              <span className="text-yellow-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> STARTS TODAY
              </span>
            ) : (
              <span className="text-slate-400 flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-yellow-400" /> EVENT COUNTDOWN
              </span>
            )}
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            {formattedTargetTime}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 font-mono tabular-nums text-slate-100">
          <div className="flex flex-col items-center bg-slate-900/90 px-2 py-2 rounded-xl border border-slate-800">
            <span className={`text-xl font-black ${isUrgent ? 'text-amber-400' : isToday ? 'text-yellow-400' : 'text-slate-100'}`}>
              {pad(countdown.days)}
            </span>
            <span className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">DAYS</span>
          </div>
          <div className="flex flex-col items-center bg-slate-900/90 px-2 py-2 rounded-xl border border-slate-800">
            <span className={`text-xl font-black ${isUrgent ? 'text-amber-400' : isToday ? 'text-yellow-400' : 'text-slate-100'}`}>
              {pad(countdown.hours)}
            </span>
            <span className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">HOURS</span>
          </div>
          <div className="flex flex-col items-center bg-slate-900/90 px-2 py-2 rounded-xl border border-slate-800">
            <span className={`text-xl font-black ${isUrgent ? 'text-amber-400' : isToday ? 'text-yellow-400' : 'text-slate-100'}`}>
              {pad(countdown.minutes)}
            </span>
            <span className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">MINS</span>
          </div>
          <div className="flex flex-col items-center bg-slate-900/90 px-2 py-2 rounded-xl border border-slate-800">
            <span className={`text-xl font-black ${isUrgent ? 'text-amber-400 animate-pulse' : isToday ? 'text-yellow-400' : 'text-slate-100'}`}>
              {pad(countdown.seconds)}
            </span>
            <span className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">SECS</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VARIANT 2: BADGE (Compact single pill)
  // ==========================================
  if (variant === 'badge') {
    if (countdown.status === 'ended') {
      return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono text-slate-500 bg-slate-900/70 border border-slate-800 ${className}`}>
          <CheckCircle2 className="w-3 h-3 text-slate-600" />
          <span>Ended</span>
        </span>
      );
    }

    if (countdown.status === 'live') {
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 ${className}`}>
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span>LIVE • Ends {pad(countdown.hours)}:{pad(countdown.minutes)}:{pad(countdown.seconds)}</span>
        </span>
      );
    }

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums border ${
        isUrgent 
          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 animate-pulse' 
          : isToday
          ? 'bg-yellow-400/10 border-yellow-400/30 text-yellow-400'
          : 'bg-slate-900/80 border-slate-800 text-slate-300'
      } ${className}`}>
        {showIcon && <Clock className="w-3 h-3 text-yellow-400 shrink-0" />}
        <span>
          {countdown.days > 0 ? `${countdown.days}d ` : ''}
          {pad(countdown.hours)}h {pad(countdown.minutes)}m {pad(countdown.seconds)}s
        </span>
      </span>
    );
  }

  // ==========================================
  // VARIANT 3: ROW (Standard Event Row Display)
  // ==========================================

  // Status: Ended
  if (countdown.status === 'ended') {
    return (
      <div 
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[10px] font-mono text-slate-500 ${className}`}
        title="This event has concluded"
      >
        <CheckCircle2 className="w-3 h-3 text-slate-600 shrink-0" />
        <span className="font-semibold uppercase tracking-wider">Concluded</span>
      </div>
    );
  }

  // Status: Live In Progress
  if (countdown.status === 'live') {
    return (
      <div 
        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono shadow-sm shadow-emerald-500/10 ${className}`}
        title="Event is currently active!"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="font-extrabold uppercase tracking-wide text-emerald-400 flex items-center gap-1">
          <Radio className="w-3 h-3 animate-pulse" /> LIVE NOW
        </span>
        <span className="text-slate-600 font-bold">•</span>
        <span className="text-slate-300 font-medium tabular-nums flex items-center gap-1 text-[10px]">
          <span className="text-slate-400">Ends in</span>
          <span className="font-bold text-emerald-300">
            {countdown.hours > 0 && <span>{pad(countdown.hours)}h </span>}
            {pad(countdown.minutes)}m {pad(countdown.seconds)}s
          </span>
        </span>
      </div>
    );
  }

  // Status: Upcoming (Countdown to Event Start)
  return (
    <div 
      className={`inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11px] tabular-nums transition-all border ${
        isUrgent
          ? 'bg-amber-950/30 border-amber-500/40 text-amber-200 shadow-sm shadow-amber-500/15'
          : isToday
          ? 'bg-yellow-950/20 border-yellow-500/30 text-yellow-300'
          : 'bg-slate-950/80 border-slate-800/90 text-slate-300 hover:border-slate-700'
      } ${className}`}
      title={`Starts at ${countdown.formattedTargetTime}`}
    >
      {/* Dynamic Status Icon / Tag */}
      <div className="flex items-center gap-1 shrink-0">
        {isUrgent ? (
          <span className="flex items-center gap-1 text-[10px] font-black text-amber-400 uppercase tracking-wider bg-amber-400/15 px-1.5 py-0.5 rounded">
            <Flame className="w-3 h-3 text-amber-400 animate-bounce" />
            <span>SOON</span>
          </span>
        ) : isToday ? (
          <span className="flex items-center gap-1 text-[10px] font-black text-yellow-400 uppercase tracking-wider bg-yellow-400/15 px-1.5 py-0.5 rounded">
            <Zap className="w-3 h-3 text-yellow-400" />
            <span>TODAY</span>
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            {showIcon && <Timer className="w-3 h-3 text-yellow-400 shrink-0" />}
            <span className="hidden sm:inline">STARTS IN</span>
            <span className="sm:hidden">IN</span>
          </span>
        )}
      </div>

      {/* Segmented Clock Digits */}
      <div className="flex items-center gap-0.5 font-bold">
        {countdown.days > 0 && (
          <>
            <span className="px-1 py-0.2 bg-slate-900/90 border border-slate-800 rounded text-slate-100 font-extrabold text-[11px]">
              {countdown.days}
            </span>
            <span className="text-[10px] text-slate-500 font-normal mr-1">d</span>
          </>
        )}

        <span className={`px-1 py-0.2 bg-slate-900/90 border border-slate-800 rounded font-extrabold text-[11px] ${
          isUrgent ? 'text-amber-300' : isToday ? 'text-yellow-300' : 'text-slate-100'
        }`}>
          {pad(countdown.hours)}
        </span>
        <span className="text-[10px] text-slate-500 font-normal mr-1">h</span>

        <span className={`px-1 py-0.2 bg-slate-900/90 border border-slate-800 rounded font-extrabold text-[11px] ${
          isUrgent ? 'text-amber-300' : isToday ? 'text-yellow-300' : 'text-slate-100'
        }`}>
          {pad(countdown.minutes)}
        </span>
        <span className="text-[10px] text-slate-500 font-normal mr-1">m</span>

        <span className={`px-1 py-0.2 bg-slate-900/90 border border-slate-800 rounded font-extrabold text-[11px] ${
          isUrgent ? 'text-amber-400 animate-pulse' : isToday ? 'text-yellow-400' : 'text-yellow-400/90'
        }`}>
          {pad(countdown.seconds)}
        </span>
        <span className="text-[10px] text-slate-500 font-normal">s</span>
      </div>

      {/* Quick Alarm 1-Tap Trigger */}
      {onQuickAlarm && countdown.status === 'upcoming' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAlarm(15);
          }}
          className={`ml-1 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 transition cursor-pointer font-mono font-bold ${
            hasAlarmActive
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-xs'
              : 'bg-slate-900 hover:bg-yellow-400 hover:text-slate-950 text-slate-400 hover:border-yellow-400 border border-slate-800'
          }`}
          title={hasAlarmActive ? "Alarm active: 15-minute alert is armed" : "Click to arm instant 15-min raid reminder"}
        >
          <Bell className={`w-2.5 h-2.5 ${hasAlarmActive ? 'fill-emerald-400' : ''}`} />
          <span>{hasAlarmActive ? '15m' : '+15m'}</span>
        </button>
      )}

      {/* Live Pulsing Dot */}
      <span className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-0.5 opacity-60" />
    </div>
  );
};
