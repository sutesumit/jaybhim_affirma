"use client";

import { useState, useEffect } from "react";

export const TEN_MINUTES_MS = 10 * 60 * 1000;

export function useCountdownTimer(createdAt: string, durationMs: number = TEN_MINUTES_MS) {
  const [remainingMs, setRemainingMs] = useState(() => {
    const elapsed = Date.now() - new Date(createdAt).getTime();
    return Math.max(0, durationMs - elapsed);
  });

  useEffect(() => {
    const elapsed = Date.now() - new Date(createdAt).getTime();
    const initialRemaining = Math.max(0, durationMs - elapsed);
    setRemainingMs(initialRemaining);

    if (initialRemaining <= 0) return;

    const id = setInterval(() => {
      const elapsed = Date.now() - new Date(createdAt).getTime();
      const rem = Math.max(0, durationMs - elapsed);
      setRemainingMs(rem);
      if (rem <= 0) clearInterval(id);
    }, 1000);

    return () => clearInterval(id);
  }, [createdAt, durationMs]);

  return remainingMs;
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
