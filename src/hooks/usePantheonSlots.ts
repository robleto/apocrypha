'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'apocrypha-pantheon-slots';

export type SlotAssignments = Record<string, string | null>; // seatId → deitySlug

function load(): SlotAssignments {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function save(assignments: SlotAssignments) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
  } catch {
    // storage full / private mode
  }
}

export function usePantheonSlots() {
  const [assignments, setAssignments] = useState<SlotAssignments>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAssignments(load());
    setReady(true);
  }, []);

  const assign = useCallback((seatId: string, deitySlug: string) => {
    setAssignments(prev => {
      // If this deity is already in another seat, remove it there first
      const cleaned = Object.fromEntries(
        Object.entries(prev).map(([k, v]) => [k, v === deitySlug ? null : v])
      );
      const next = { ...cleaned, [seatId]: deitySlug };
      save(next);
      return next;
    });
  }, []);

  const unassign = useCallback((seatId: string) => {
    setAssignments(prev => {
      const next = { ...prev, [seatId]: null };
      save(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    const next: SlotAssignments = {};
    save(next);
    setAssignments(next);
  }, []);

  const filledCount = Object.values(assignments).filter(Boolean).length;
  const slugs = Object.values(assignments).filter((s): s is string => !!s);

  return { assignments, assign, unassign, clearAll, filledCount, slugs, ready };
}
