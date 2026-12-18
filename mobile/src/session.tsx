import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenId } from './data/types';

/**
 * The "Time and revenue" counter in the header: how long you've been trying to
 * leave, and what the (simulated) company earned from your attention meanwhile.
 * The reveal screen stops the counter.
 */

// Matches the design's illustrative values: 14 min 08 sec ≈ $2.61.
const REVENUE_PER_SECOND = 2.61 / (14 * 60 + 8);

type Session = {
  elapsed: number; // seconds
  revenue: number; // dollars
  stopped: boolean;
  stop: () => void;
  restart: () => void;
  /** Journey tracking for the reveal (11) and the fair comparison (12A). */
  visited: ScreenId[];
  /** Screen visits in order, counting repeats. */
  visits: number;
  taps: number;
  /** Times Heartbound "kept" you (KEEP screen). */
  kept: number;
  /** Taps it took to reach the reveal (frozen when the counter stops). */
  revealTaps: number | null;
  visit: (id: ScreenId) => void;
  tap: () => void;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [visited, setVisited] = useState<ScreenId[]>([]);
  const [visits, setVisits] = useState(0);
  const [taps, setTaps] = useState(0);
  const [kept, setKept] = useState(0);

  const visit = useCallback((id: ScreenId) => {
    setVisits((n) => n + 1);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
    if (id === 'KEEP') setKept((n) => n + 1);
  }, []);
  const tap = useCallback(() => setTaps((n) => n + 1), []);
  const [revealTaps, setRevealTaps] = useState<number | null>(null);
  const tapsRef = useRef(0);
  tapsRef.current = taps;

  useEffect(() => {
    if (stoppedAt !== null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stoppedAt]);

  const stop = useCallback(() => {
    setStoppedAt((prev) => prev ?? Date.now());
    setRevealTaps((prev) => prev ?? tapsRef.current);
  }, []);

  const restart = useCallback(() => {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setStoppedAt(null);
    setVisited([]);
    setVisits(0);
    setTaps(0);
    setKept(0);
    setRevealTaps(null);
  }, []);

  const value = useMemo<Session>(() => {
    const end = stoppedAt ?? now;
    const elapsed = Math.max(0, Math.floor((end - startedAt) / 1000));
    return {
      elapsed,
      revenue: elapsed * REVENUE_PER_SECOND,
      stopped: stoppedAt !== null,
      stop,
      restart,
      visited,
      visits,
      taps,
      kept,
      revealTaps,
      visit,
      tap,
    };
  }, [now, startedAt, stoppedAt, stop, restart, visited, visits, taps, kept, revealTaps, visit, tap]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}

export const formatClock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export const formatLong = (s: number) =>
  `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} sec`;

export const formatMoney = (n: number) => `$${n.toFixed(2)}`;
