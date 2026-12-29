import { BASE_FIGHTERS, FIGHTER_ORDER } from './fighters';
import type { FighterArchetype, SavedStats } from './types';

const KEY = 'street-brawl-arcade-v1';

export const DEFAULT_SAVED_STATS: SavedStats = {
  language: 'ar',
  mode: 'duel',
  playerMode: 'cpu',
  difficulty: 'medium',
  p1Archetype: 'fahd',
  p2Archetype: 'sakhr',
  muted: false,
  bestScore: 0,
  bestCombo: 0,
  bestWave: 1,
  totalWins: 0,
  wavesClearedTotal: 0,
  barqUnlocked: false,
  winStreak: 0,
  bestWinStreak: 0,
  unlockedFighters: [...BASE_FIGHTERS],
};

export function loadSavedStats(): SavedStats {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SAVED_STATS, unlockedFighters: [...BASE_FIGHTERS] };
    const parsed = JSON.parse(raw) as Partial<SavedStats>;
    const wavesClearedTotal = typeof parsed.wavesClearedTotal === 'number' ? parsed.wavesClearedTotal : 0;
    const prevBarq = Boolean(parsed.barqUnlocked) || wavesClearedTotal >= 5;

    const validSet = new Set<FighterArchetype>(BASE_FIGHTERS);
    if (Array.isArray(parsed.unlockedFighters)) {
      for (const id of parsed.unlockedFighters) {
        if (FIGHTER_ORDER.includes(id)) validSet.add(id);
      }
    }
    if (prevBarq) validSet.add('barq');

    const unlockedFighters = Array.from(validSet);
    const winStreak = typeof parsed.winStreak === 'number' && parsed.winStreak >= 0 ? Math.floor(parsed.winStreak) : 0;
    const bestWinStreak =
      typeof parsed.bestWinStreak === 'number' && parsed.bestWinStreak >= winStreak
        ? Math.floor(parsed.bestWinStreak)
        : winStreak;

    return {
      ...DEFAULT_SAVED_STATS,
      ...parsed,
      wavesClearedTotal,
      barqUnlocked: unlockedFighters.includes('barq'),
      winStreak,
      bestWinStreak,
      unlockedFighters,
    };
  } catch {
    return { ...DEFAULT_SAVED_STATS, unlockedFighters: [...BASE_FIGHTERS] };
  }
}

export function persistStats(stats: SavedStats) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}
