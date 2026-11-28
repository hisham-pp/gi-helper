"use client";

import { useEffect, useState } from "react";
import {
  SCAN_STATS_EVENT,
  type ScanStats,
  type ScanStatsLive,
  type ScanStatsResponse,
} from "./stats";
import { subscribeToScanStats } from "./live";

/** Keeps the higher total, so a CDN copy a minute old can't undo a scan just recorded. */
function newer(prev: ScanStats | null, next: ScanStats): ScanStats {
  return prev && prev.total > next.total ? prev : next;
}

interface StoreState {
  stats: ScanStats | null;
  live: ScanStatsLive | null;
  loaded: boolean;
}

let state: StoreState = { stats: null, live: null, loaded: false };
const listeners = new Set<(next: StoreState) => void>();
let activeConsumers = 0;
let stopRealtime: (() => void) | null = null;
let removeEventListener: (() => void) | null = null;
let inflight: Promise<void> | null = null;

function notify() {
  for (const listener of listeners) {
    listener(state);
  }
}

function applyStats(next: ScanStats) {
  const merged = newer(state.stats, next);
  if (merged === state.stats && state.loaded) return;
  state = { ...state, stats: merged, loaded: true };
  notify();
}

function updateLive(nextLive: ScanStatsLive | undefined) {
  if (!nextLive) return;
  if (state.live?.url === nextLive.url && state.live.key === nextLive.key) return;
  state = { ...state, live: nextLive };
  notify();
  if (activeConsumers > 0) {
    stopRealtime?.();
    stopRealtime = subscribeToScanStats(nextLive, applyStats, refreshScanStats);
  }
}

export function refreshScanStats(): void {
  if (inflight) return;
  inflight = fetch("/api/stats/scans")
    .then((res) => (res.ok ? (res.json() as Promise<ScanStatsResponse>) : null))
    .then((body) => {
      if (!body) {
        if (!state.loaded) {
          state = { ...state, loaded: true };
          notify();
        }
        return;
      }
      applyStats(body);
      updateLive(body.live);
    })
    .catch(() => {
      if (!state.loaded) {
        state = { ...state, loaded: true };
        notify();
      }
    })
    .finally(() => {
      inflight = null;
    });
}

function startStore() {
  if (typeof window === "undefined") return;
  if (!removeEventListener) {
    const handleStats = (e: Event) => applyStats((e as CustomEvent<ScanStats>).detail);
    window.addEventListener(SCAN_STATS_EVENT, handleStats);
    removeEventListener = () => {
      window.removeEventListener(SCAN_STATS_EVENT, handleStats);
      removeEventListener = null;
    };
  }
  refreshScanStats();
  if (state.live && !stopRealtime) {
    stopRealtime = subscribeToScanStats(state.live, applyStats, refreshScanStats);
  }
}

function stopStore() {
  stopRealtime?.();
  stopRealtime = null;
  removeEventListener?.();
}

/**
 * Shared client hook for `/api/stats/scans` + `SCAN_STATS_EVENT` + Supabase Realtime.
 * Deduplicates network requests and WebSocket connections across all mounted counters.
 */
export function useScanStats(enabled = true): StoreState {
  const [snapshot, setSnapshot] = useState<StoreState>(state);

  useEffect(() => {
    if (!enabled) return;

    listeners.add(setSnapshot);
    setSnapshot(state);
    activeConsumers += 1;
    if (activeConsumers === 1) {
      startStore();
    } else if (!state.loaded) {
      refreshScanStats();
    }

    return () => {
      listeners.delete(setSnapshot);
      activeConsumers = Math.max(0, activeConsumers - 1);
      if (activeConsumers === 0) {
        stopStore();
      }
    };
  }, [enabled]);

  return snapshot;
}
