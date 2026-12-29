import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BASE_FIGHTERS, FIGHTER_ORDER } from './fighters';
import type { Language } from './i18n';
import type { Difficulty, FighterArchetype, GameMode, PlayerMode, SavedStats } from './types';

const VALID_LANGS: Language[] = ['ar', 'en', 'es', 'es-AR'];
const VALID_MODES: GameMode[] = ['duel', 'waves'];
const VALID_PLAYER_MODES: PlayerMode[] = ['cpu', '2p'];
const VALID_DIFFS: Difficulty[] = ['easy', 'medium', 'hard'];

const DISPLAY_NAME_MAX = 40;
const EMAIL_MAX = 254;

export function sanitizeDisplayName(raw: string | null | undefined, fallback = 'Fighter'): string {
  const cleaned = (raw ?? '').trim().slice(0, DISPLAY_NAME_MAX);
  return cleaned.length > 0 ? cleaned : fallback.slice(0, DISPLAY_NAME_MAX);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function sanitizeUnlocked(raw: unknown): FighterArchetype[] {
  const set = new Set<FighterArchetype>(BASE_FIGHTERS);
  if (Array.isArray(raw)) {
    for (const id of raw) {
      if (typeof id === 'string' && FIGHTER_ORDER.includes(id as FighterArchetype)) {
        set.add(id as FighterArchetype);
      }
    }
  }
  return Array.from(set).slice(0, 7);
}

function sanitizeStats(raw: Partial<SavedStats>, fallback: SavedStats): SavedStats {
  const unlockedFighters = sanitizeUnlocked(raw.unlockedFighters ?? fallback.unlockedFighters);
  const winStreak = clampInt(raw.winStreak, 0, 100000, fallback.winStreak);
  const bestWinStreak = Math.max(winStreak, clampInt(raw.bestWinStreak, 0, 100000, fallback.bestWinStreak));
  const language = VALID_LANGS.includes(raw.language as Language) ? (raw.language as Language) : fallback.language;
  const mode = VALID_MODES.includes(raw.mode as GameMode) ? (raw.mode as GameMode) : fallback.mode;
  const playerMode = VALID_PLAYER_MODES.includes(raw.playerMode as PlayerMode)
    ? (raw.playerMode as PlayerMode)
    : fallback.playerMode;
  const difficulty = VALID_DIFFS.includes(raw.difficulty as Difficulty)
    ? (raw.difficulty as Difficulty)
    : fallback.difficulty;
  const p1Archetype =
    raw.p1Archetype && unlockedFighters.includes(raw.p1Archetype) ? raw.p1Archetype : 'fahd';
  const p2Archetype =
    raw.p2Archetype && unlockedFighters.includes(raw.p2Archetype) ? raw.p2Archetype : 'raad';

  return {
    language,
    mode,
    playerMode,
    difficulty,
    p1Archetype,
    p2Archetype,
    muted: typeof raw.muted === 'boolean' ? raw.muted : fallback.muted,
    bestScore: clampInt(raw.bestScore, 0, 100000000, fallback.bestScore),
    bestCombo: clampInt(raw.bestCombo, 0, 100000, fallback.bestCombo),
    bestWave: clampInt(raw.bestWave, 1, 100000, fallback.bestWave),
    totalWins: clampInt(raw.totalWins, 0, 1000000, fallback.totalWins),
    wavesClearedTotal: clampInt(raw.wavesClearedTotal, 0, 1000000, fallback.wavesClearedTotal),
    barqUnlocked: unlockedFighters.includes('barq'),
    winStreak,
    bestWinStreak,
    unlockedFighters,
  };
}

function mergeStats(local: SavedStats, remote: SavedStats): { merged: SavedStats; dirtyForCloud: boolean } {
  const unlockedSet = new Set<FighterArchetype>([...remote.unlockedFighters, ...local.unlockedFighters]);
  const unlockedFighters = Array.from(unlockedSet).slice(0, 7);
  const winStreak = Math.max(remote.winStreak, local.winStreak);
  const bestWinStreak = Math.max(remote.bestWinStreak, local.bestWinStreak, winStreak);
  const bestScore = Math.max(remote.bestScore, local.bestScore);
  const bestCombo = Math.max(remote.bestCombo, local.bestCombo);
  const bestWave = Math.max(remote.bestWave, local.bestWave);
  const totalWins = Math.max(remote.totalWins, local.totalWins);
  const wavesClearedTotal = Math.max(remote.wavesClearedTotal, local.wavesClearedTotal);

  const dirtyForCloud =
    unlockedFighters.length > remote.unlockedFighters.length ||
    winStreak > remote.winStreak ||
    bestWinStreak > remote.bestWinStreak ||
    bestScore > remote.bestScore ||
    bestCombo > remote.bestCombo ||
    bestWave > remote.bestWave ||
    totalWins > remote.totalWins ||
    wavesClearedTotal > remote.wavesClearedTotal;

  const merged: SavedStats = {
    ...remote,
    bestScore,
    bestCombo,
    bestWave,
    totalWins,
    wavesClearedTotal,
    winStreak,
    bestWinStreak,
    unlockedFighters,
    barqUnlocked: unlockedFighters.includes('barq'),
    p1Archetype: unlockedFighters.includes(remote.p1Archetype) ? remote.p1Archetype : 'fahd',
    p2Archetype: unlockedFighters.includes(remote.p2Archetype) ? remote.p2Archetype : 'raad',
  };

  return { merged, dirtyForCloud };
}

export interface LoadedCloudAccount {
  displayName: string;
  stats: SavedStats;
}

export async function loadOrCreateCloudProfile(
  user: User,
  localStats: SavedStats,
  preferredDisplayName?: string
): Promise<LoadedCloudAccount> {
  const profilePath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  const profileRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');

  let snap;
  try {
    snap = await getDoc(profileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  if (snap.exists()) {
    const data = snap.data() as Partial<SavedStats> & { displayName?: string };
    const remoteStats = sanitizeStats(data, localStats);
    const { merged, dirtyForCloud } = mergeStats(localStats, remoteStats);
    const displayName = sanitizeDisplayName(
      preferredDisplayName || data.displayName || user.displayName || user.email?.split('@')[0],
      'Fighter'
    );

    if (dirtyForCloud || (preferredDisplayName && preferredDisplayName !== data.displayName)) {
      await saveCloudStats(user, displayName, merged);
    }
    return { displayName, stats: merged };
  }

  // First time profile creation: atomically write public game profile and isolated PII doc
  const cleanStats = sanitizeStats(localStats, localStats);
  const displayName = sanitizeDisplayName(
    preferredDisplayName || user.displayName || user.email?.split('@')[0],
    'Fighter'
  );
  const email = (user.email ?? 'player@example.com').trim().slice(0, EMAIL_MAX);

  try {
    const batch = writeBatch(db);
    batch.set(profileRef, {
      ownerId: user.uid,
      displayName,
      language: cleanStats.language,
      mode: cleanStats.mode,
      playerMode: cleanStats.playerMode,
      difficulty: cleanStats.difficulty,
      p1Archetype: cleanStats.p1Archetype,
      p2Archetype: cleanStats.p2Archetype,
      muted: cleanStats.muted,
      bestScore: cleanStats.bestScore,
      bestCombo: cleanStats.bestCombo,
      bestWave: cleanStats.bestWave,
      totalWins: cleanStats.totalWins,
      wavesClearedTotal: cleanStats.wavesClearedTotal,
      barqUnlocked: cleanStats.barqUnlocked,
      winStreak: cleanStats.winStreak,
      bestWinStreak: cleanStats.bestWinStreak,
      unlockedFighters: cleanStats.unlockedFighters,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(privateRef, {
      ownerId: user.uid,
      email: email.length >= 3 ? email : 'player@example.com',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath} & ${privatePath}`);
  }

  return { displayName, stats: cleanStats };
}

export async function saveCloudStats(
  user: User,
  displayName: string,
  stats: SavedStats
): Promise<void> {
  const profilePath = `users/${user.uid}`;
  const cleanStats = sanitizeStats(stats, stats);
  const cleanName = sanitizeDisplayName(displayName, user.displayName || 'Fighter');

  try {
    await updateDoc(doc(db, 'users', user.uid), {
      displayName: cleanName,
      language: cleanStats.language,
      mode: cleanStats.mode,
      playerMode: cleanStats.playerMode,
      difficulty: cleanStats.difficulty,
      p1Archetype: cleanStats.p1Archetype,
      p2Archetype: cleanStats.p2Archetype,
      muted: cleanStats.muted,
      bestScore: cleanStats.bestScore,
      bestCombo: cleanStats.bestCombo,
      bestWave: cleanStats.bestWave,
      totalWins: cleanStats.totalWins,
      wavesClearedTotal: cleanStats.wavesClearedTotal,
      barqUnlocked: cleanStats.barqUnlocked,
      winStreak: cleanStats.winStreak,
      bestWinStreak: cleanStats.bestWinStreak,
      unlockedFighters: cleanStats.unlockedFighters,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }
}
