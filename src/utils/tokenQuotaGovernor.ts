export interface QuotaHistoryItem {
  timestamp: number;
  endpoint: string;
  cached: boolean;
  modelUsed?: string;
}

export interface DailyQuotaState {
  utcDate: string;
  used: number;
  limit: number;
  forceLocalMode: boolean;
  history: QuotaHistoryItem[];
}

export const QUOTA_STORAGE_KEY = 'poke_daily_ai_quota_v2';
export const DEFAULT_DAILY_LIMIT = 15;
export const PRO_DAILY_LIMIT = 100;
export const MAX_PROMPT_CHARS = 300;

export function isProSubscriptionActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem('cached_trainer_pro_subscription');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && parsed.active);
  } catch {
    return false;
  }
}

export function getActiveDailyLimit(): number {
  return isProSubscriptionActive() ? PRO_DAILY_LIMIT : DEFAULT_DAILY_LIMIT;
}

export function getCurrentUtcDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getSecondsUntilNextUtcMidnight(): number {
  const now = new Date();
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0, 0, 0, 0
  );
  return Math.max(0, Math.floor((nextMidnight - now.getTime()) / 1000));
}

export function formatCountdownHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function loadDailyQuotaState(): DailyQuotaState {
  const todayUtc = getCurrentUtcDateString();
  const tierLimit = getActiveDailyLimit();

  if (typeof window === 'undefined') {
    return {
      utcDate: todayUtc,
      used: 0,
      limit: tierLimit,
      forceLocalMode: false,
      history: []
    };
  }

  try {
    const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyQuotaState>;
      if (parsed.utcDate === todayUtc) {
        return {
          utcDate: todayUtc,
          used: typeof parsed.used === 'number' ? Math.max(0, parsed.used) : 0,
          limit: tierLimit,
          forceLocalMode: Boolean(parsed.forceLocalMode),
          history: Array.isArray(parsed.history) ? parsed.history.slice(0, 30) : []
        };
      }
      const resetState: DailyQuotaState = {
        utcDate: todayUtc,
        used: 0,
        limit: tierLimit,
        forceLocalMode: Boolean(parsed.forceLocalMode),
        history: []
      };
      localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(resetState));
      return resetState;
    }
  } catch {
    // Fallback on parse error
  }

  const initial: DailyQuotaState = {
    utcDate: todayUtc,
    used: 0,
    limit: tierLimit,
    forceLocalMode: false,
    history: []
  };
  try {
    localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function saveDailyQuotaState(state: DailyQuotaState): DailyQuotaState {
  const normalized: DailyQuotaState = {
    ...state,
    limit: getActiveDailyLimit()
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent('poke-quota-updated', { detail: normalized }));
    } catch {}
  }
  return normalized;
}

export function syncQuotaWithSubscriptionTier(): DailyQuotaState {
  const current = loadDailyQuotaState();
  return saveDailyQuotaState({
    ...current,
    limit: getActiveDailyLimit()
  });
}

export function canExecuteCloudAiQuery(): { allowed: boolean; reason?: string; state: DailyQuotaState } {
  const state = loadDailyQuotaState();
  if (state.forceLocalMode) {
    return {
      allowed: false,
      reason: 'Local Zero-Token Strategy Mode is active.',
      state
    };
  }
  if (state.used >= state.limit) {
    return {
      allowed: false,
      reason: `Daily AI quota (${state.limit}/${state.limit}) reached. Using deterministic local engine until UTC reset.`,
      state
    };
  }
  return { allowed: true, state };
}

export function recordAiQueryUsage(endpoint: string, cached: boolean, modelUsed?: string): DailyQuotaState {
  const current = loadDailyQuotaState();
  const nextUsed = cached ? current.used : Math.min(current.limit, current.used + 1);
  const nextState: DailyQuotaState = {
    ...current,
    used: nextUsed,
    history: [
      {
        timestamp: Date.now(),
        endpoint,
        cached,
        modelUsed
      },
      ...current.history
    ].slice(0, 30)
  };
  return saveDailyQuotaState(nextState);
}

export function toggleForceLocalMode(forceLocal?: boolean): DailyQuotaState {
  const current = loadDailyQuotaState();
  const nextState: DailyQuotaState = {
    ...current,
    forceLocalMode: typeof forceLocal === 'boolean' ? forceLocal : !current.forceLocalMode
  };
  return saveDailyQuotaState(nextState);
}

export function sanitizePromptInput(input: string, maxLen = MAX_PROMPT_CHARS): string {
  return (input || '').trim().slice(0, maxLen);
}
