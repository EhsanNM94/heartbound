import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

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
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (stoppedAt !== null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stoppedAt]);

  const stop = useCallback(() => {
    setStoppedAt((prev) => prev ?? Date.now());
  }, []);

  const restart = useCallback(() => {
    const t = Date.now();
    setStartedAt(t);
    setNow(t);
    setStoppedAt(null);
  }, []);

  const value = useMemo<Session>(() => {
    const end = stoppedAt ?? now;
    const elapsed = Math.max(0, Math.floor((end - startedAt) / 1000));
    return { elapsed, revenue: elapsed * REVENUE_PER_SECOND, stopped: stoppedAt !== null, stop, restart };
  }, [now, startedAt, stoppedAt, stop, restart]);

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
