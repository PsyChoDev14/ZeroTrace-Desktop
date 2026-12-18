// Asks for a rating only after the app has clearly been working: 5 sessions of 10+ minutes that moved
// real data, on 3 different days. Same limits as the Android app (at most 3 asks, 30 days apart).

export const GOOD_SESSION_SECONDS = 600;
export const GOOD_SESSION_BYTES = 5_000_000;
const MIN_GOOD_SESSIONS = 5;
const MIN_GOOD_DAYS = 3;
const MAX_ASKS = 3;
const DAYS_BETWEEN_ASKS = 30;
const KEY = 'zt.ratePrompt';

export interface RateStats {
  sessions: number;
  days: number;
  lastGoodDay: number;
  asks: number;
  lastAskDay: number;
  finished: boolean;
}

export const EMPTY_STATS: RateStats = { sessions: 0, days: 0, lastGoodDay: -1, asks: 0, lastAskDay: -1, finished: false };

export const afterGoodSession = (s: RateStats, day: number): RateStats => ({
  ...s,
  sessions: s.sessions + 1,
  days: day === s.lastGoodDay ? s.days : s.days + 1,
  lastGoodDay: day,
});

export const shouldAsk = (s: RateStats, day: number): boolean =>
  !s.finished &&
  s.asks < MAX_ASKS &&
  s.sessions >= MIN_GOOD_SESSIONS &&
  s.days >= MIN_GOOD_DAYS &&
  (s.lastAskDay < 0 || day - s.lastAskDay >= DAYS_BETWEEN_ASKS);

const today = () => Math.floor(Date.now() / 86_400_000);

function load(): RateStats {
  try {
    return { ...EMPTY_STATS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return EMPTY_STATS;
  }
}

function save(s: RateStats) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* worst case we never ask */ }
}

/** Records a good session. Returns true if the rating prompt should be shown now (and counts it as asked). */
export function recordGoodSession(): boolean {
  const day = today();
  const stats = afterGoodSession(load(), day);
  const ask = shouldAsk(stats, day);
  save(ask ? { ...stats, asks: stats.asks + 1, lastAskDay: day } : stats);
  return ask;
}

/** Rated, or asked not to be asked again. */
export function finishRating() {
  save({ ...load(), finished: true });
}
