import { onAuthStateChanged, type User } from 'firebase/auth';
import { Play, RotateCcw, Trophy, Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { GameHud } from './components/GameHud';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { TitleMenu } from './components/TitleMenu';
import { auth } from './firebase';
import { loadOrCreateCloudProfile, sanitizeDisplayName, saveCloudStats } from './game/cloudSync';
import { StreetBrawlEngine } from './game/engine';
import { isFighterUnlocked, UNLOCK_STREAKS, UNLOCKABLE_ORDER } from './game/fighters';
import { TRANSLATIONS, type Language } from './game/i18n';
import { loadSavedStats, persistStats } from './game/storage';
import type { FighterArchetype, GameConfig, HudSnapshot, SavedStats, TouchInputState } from './game/types';

export default function App() {
  const initialStats = useRef<SavedStats>(loadSavedStats()).current;
  const safeP1 = isFighterUnlocked(initialStats.p1Archetype, initialStats.unlockedFighters)
    ? initialStats.p1Archetype
    : 'fahd';
  const safeP2 = isFighterUnlocked(initialStats.p2Archetype, initialStats.unlockedFighters)
    ? initialStats.p2Archetype
    : 'raad';

  const [stats, setStats] = useState<SavedStats>(() => ({
    ...initialStats,
    p1Archetype: safeP1,
    p2Archetype: safeP2,
  }));
  const [config, setConfig] = useState<GameConfig>({
    language: initialStats.language,
    mode: initialStats.mode,
    playerMode: initialStats.playerMode,
    difficulty: initialStats.difficulty,
    p1Archetype: safeP1,
    p2Archetype: safeP2,
  });
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [unlockedThisRun, setUnlockedThisRun] = useState<FighterArchetype[]>([]);
  const [streakWasReset, setStreakWasReset] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [accountName, setAccountName] = useState<string>('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [verifyTick, setVerifyTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<StreetBrawlEngine | null>(null);
  const statsRef = useRef<SavedStats>({ ...initialStats, p1Archetype: safeP1, p2Archetype: safeP2 });
  const cloudReadyUidRef = useRef<string | null>(null);
  const pendingDisplayNameRef = useRef<string | undefined>(undefined);
  const saveTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[config.language];

  // Sync document lang & RTL/LTR direction dynamically on every language switch
  useEffect(() => {
    document.documentElement.lang = config.language;
    document.documentElement.dir = t.dir;
    document.title = `${t.title}`;
  }, [config.language, t.dir, t.title]);

  // Subscribe to Firebase Auth readiness & account changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        setAccountName(
          sanitizeDisplayName(
            pendingDisplayNameRef.current || user.displayName || user.email?.split('@')[0],
            'Fighter'
          )
        );
      } else {
        cloudReadyUidRef.current = null;
        pendingDisplayNameRef.current = undefined;
        setAccountName('');
      }
    });
    return unsub;
  }, []);

  // Load & merge cloud profile when a verified user signs in
  useEffect(() => {
    if (!authReady || !authUser || !authUser.emailVerified) return;
    let cancelled = false;
    const uid = authUser.uid;
    void (async () => {
      try {
        const preferred = pendingDisplayNameRef.current;
        const loaded = await loadOrCreateCloudProfile(authUser, statsRef.current, preferred);
        if (cancelled) return;
        pendingDisplayNameRef.current = undefined;
        cloudReadyUidRef.current = uid;
        setAccountName(loaded.displayName);
        statsRef.current = loaded.stats;
        setStats(loaded.stats);
        setConfig({
          language: loaded.stats.language,
          mode: loaded.stats.mode,
          playerMode: loaded.stats.playerMode,
          difficulty: loaded.stats.difficulty,
          p1Archetype: loaded.stats.p1Archetype,
          p2Archetype: loaded.stats.p2Archetype,
        });
        engineRef.current?.setUnlockedFighters(loaded.stats.unlockedFighters);
        engineRef.current?.updateConfig({
          language: loaded.stats.language,
          mode: loaded.stats.mode,
          playerMode: loaded.stats.playerMode,
          difficulty: loaded.stats.difficulty,
          p1Archetype: loaded.stats.p1Archetype,
          p2Archetype: loaded.stats.p2Archetype,
        });
        engineRef.current?.setMuted(loaded.stats.muted);
      } catch {
        // Error already logged with structured context via handleFirestoreError
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, authUser, verifyTick]);

  // Persist locally immediately, and debounce cloud saves (>= 1.5s) for verified signed-in users
  useEffect(() => {
    statsRef.current = stats;
    persistStats(stats);

    if (!authReady || !authUser || !authUser.emailVerified) return;
    if (cloudReadyUidRef.current !== authUser.uid) return;

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    const snapStats = stats;
    const snapName = accountName || authUser.displayName || 'Fighter';
    const userSnapshot = authUser;
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      void saveCloudStats(userSnapshot, snapName, snapStats).catch(() => {
        // Structured context already logged
      });
    }, 1500);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [stats, authReady, authUser, accountName]);

  // Mount isolated 60fps Canvas game engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new StreetBrawlEngine(
      canvas,
      config,
      stats.muted,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onMatchFinished: (result) => {
          setStats((prev) => ({
            ...prev,
            bestScore: Math.max(prev.bestScore, result.bestScore),
            bestCombo: Math.max(prev.bestCombo, result.bestCombo),
            bestWave: Math.max(prev.bestWave, result.bestWave),
            totalWins: result.won ? prev.totalWins + 1 : prev.totalWins,
          }));
        },
        onStreakWin: () => {
          const prev = statsRef.current;
          const nextStreak = prev.winStreak + 1;
          const nextBest = Math.max(prev.bestWinStreak, nextStreak);
          const nextUnlocked = new Set<FighterArchetype>(prev.unlockedFighters);
          const newlyUnlocked: FighterArchetype[] = [];

          for (const id of UNLOCKABLE_ORDER) {
            const req = UNLOCK_STREAKS[id];
            if (req && nextStreak >= req && !nextUnlocked.has(id)) {
              nextUnlocked.add(id);
              newlyUnlocked.push(id);
            }
          }

          const unlockedArr = Array.from(nextUnlocked);
          const nextStats: SavedStats = {
            ...prev,
            winStreak: nextStreak,
            bestWinStreak: nextBest,
            unlockedFighters: unlockedArr,
            barqUnlocked: unlockedArr.includes('barq'),
          };
          statsRef.current = nextStats;
          setStats(nextStats);
          setStreakWasReset(false);

          if (newlyUnlocked.length > 0) {
            setUnlockedThisRun((cur) => [...cur, ...newlyUnlocked]);
            engineRef.current?.setUnlockedFighters(unlockedArr);
            engineRef.current?.notifyFighterUnlocked(newlyUnlocked[newlyUnlocked.length - 1]);
          }
        },
        onStreakLoss: () => {
          const prev = statsRef.current;
          if (prev.winStreak > 0) {
            setStreakWasReset(true);
          }
          const nextStats: SavedStats = {
            ...prev,
            winStreak: 0,
          };
          statsRef.current = nextStats;
          setStats(nextStats);
        },
      },
      initialStats.unlockedFighters
    );
    engineRef.current = engine;
    return () => {
      engineRef.current = null;
      engine.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLanguageChange = useCallback((lang: Language) => {
    setConfig((prev) => ({ ...prev, language: lang }));
    setStats((prev) => ({ ...prev, language: lang }));
    engineRef.current?.setLanguage(lang);
  }, []);

  const handleConfigChange = useCallback((patch: Partial<GameConfig>) => {
    const safePatch: Partial<GameConfig> = { ...patch };
    const unlocked = statsRef.current.unlockedFighters;
    if (safePatch.p1Archetype && !isFighterUnlocked(safePatch.p1Archetype, unlocked)) {
      delete safePatch.p1Archetype;
    }
    if (safePatch.p2Archetype && !isFighterUnlocked(safePatch.p2Archetype, unlocked)) {
      delete safePatch.p2Archetype;
    }
    setConfig((prev) => ({ ...prev, ...safePatch }));
    setStats((prev) => ({
      ...prev,
      ...(safePatch.mode ? { mode: safePatch.mode } : {}),
      ...(safePatch.playerMode ? { playerMode: safePatch.playerMode } : {}),
      ...(safePatch.difficulty ? { difficulty: safePatch.difficulty } : {}),
      ...(safePatch.p1Archetype ? { p1Archetype: safePatch.p1Archetype } : {}),
      ...(safePatch.p2Archetype ? { p2Archetype: safePatch.p2Archetype } : {}),
    }));
    engineRef.current?.updateConfig(safePatch);
  }, []);

  const handleToggleMute = useCallback(() => {
    setStats((prev) => {
      const nextMuted = !prev.muted;
      engineRef.current?.setMuted(nextMuted);
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const handleStart = useCallback(() => {
    setUnlockedThisRun([]);
    setStreakWasReset(false);
    engineRef.current?.startMatch();
  }, []);

  const handlePauseToggle = useCallback(() => {
    if (!hud) return;
    engineRef.current?.setPaused(hud.gameState === 'PLAYING');
  }, [hud]);

  const handleReturnMenu = useCallback(() => {
    engineRef.current?.returnToMenu();
  }, []);

  const handleTouchInput = useCallback((patch: Partial<TouchInputState>) => {
    engineRef.current?.setTouchInput(patch);
  }, []);

  const winnerTitle = hud
    ? hud.mode === 'waves'
      ? t.youLose
      : hud.winner === 'p1'
        ? config.playerMode === 'cpu'
          ? t.youWin
          : t.p1Wins
        : hud.winner === 'p2'
          ? config.playerMode === 'cpu'
            ? t.youLose
            : t.p2Wins
          : t.draw
    : '';

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#181A24]">
      {/* Isolated Full-Viewport Comic Arena Canvas */}
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Title Screen Overlay */}
      {(!hud || hud.gameState === 'TITLE_MENU') && (
        <TitleMenu
          config={config}
          t={t}
          stats={stats}
          accountUserName={authUser ? accountName || authUser.displayName || t.accountBtn : null}
          onOpenAuth={() => setShowAuthModal(true)}
          onLanguageChange={handleLanguageChange}
          onConfigChange={handleConfigChange}
          onToggleMute={handleToggleMute}
          onStart={handleStart}
        />
      )}

      {/* Account Login / Sign Up Modal */}
      {showAuthModal && (
        <AuthModal
          t={t}
          user={authUser}
          displayName={accountName || authUser?.displayName || 'Fighter'}
          stats={stats}
          onClose={() => setShowAuthModal(false)}
          onProfileSignedUp={(name) => {
            pendingDisplayNameRef.current = name;
            setAccountName(name);
          }}
          onUserVerifiedRefreshed={() => setVerifyTick((n) => n + 1)}
        />
      )}

      {/* Active Gameplay HUD */}
      {hud && hud.gameState !== 'TITLE_MENU' && (
        <GameHud
          hud={hud}
          language={config.language}
          t={t}
          onLanguageChange={handleLanguageChange}
          onPause={handlePauseToggle}
          onToggleMute={handleToggleMute}
          onTouchInput={handleTouchInput}
        />
      )}

      {/* Pause Overlay */}
      {hud && hud.gameState === 'PAUSED' && (
        <div
          dir={t.dir}
          className="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(20,17,24,0.68)] p-4"
        >
          <div className="comic-panel w-full max-w-sm rounded-2xl bg-[#FFF7E6] p-6 text-center">
            <h2 className={`${t.comicFontClass} comic-text-stroke text-4xl text-[#FACC15]`}>
              {t.pausedTitle}
            </h2>
            <div className="mt-3 flex justify-center">
              <LanguageSwitcher value={config.language} onChange={handleLanguageChange} compact />
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.setPaused(false)}
                className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#FACC15] py-2.5 text-sm font-black text-[#141118] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-[#141118]" />
                <span>{t.resume}</span>
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-black text-[#141118] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.restart}</span>
              </button>
              <button
                type="button"
                onClick={handleReturnMenu}
                className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-2.5 text-sm font-black text-[#FFF7E6] cursor-pointer"
              >
                <Users className="h-4 w-4" />
                <span>{t.changeFighter}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match / Game Over Summary */}
      {hud && hud.gameState === 'GAME_OVER' && (
        <div
          dir={t.dir}
          className="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(20,17,24,0.72)] p-4"
        >
          <div className="comic-panel w-full max-w-md rounded-2xl bg-[#FFF7E6] p-6 text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border-3 border-[#141118] bg-[#FACC15]">
              <Trophy className="h-6 w-6 text-[#141118]" />
            </div>
            <h2
              className={`${t.comicFontClass} comic-text-stroke text-4xl sm:text-5xl text-[#FACC15]`}
            >
              {winnerTitle}
            </h2>

            {unlockedThisRun.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {unlockedThisRun.map((id) => (
                  <div
                    key={id}
                    className="rounded-xl border-3 border-[#141118] bg-[#DC2626] px-3 py-2 text-sm font-black text-[#FFF7E6]"
                  >
                    {t.unlockBannerTemplate
                      .replace('{name}', t.fighters[id].name)
                      .replace('{weapon}', t.fighters[id].weapon)}
                  </div>
                ))}
              </div>
            )}

            {streakWasReset && (
              <div className="mt-2.5 rounded-lg border-2 border-[#141118] bg-[#FEF3C7] px-3 py-1.5 text-xs font-extrabold text-[#92400E]">
                {t.streakResetNotice}
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border-2 border-[#141118] bg-white p-3 tabular-nums">
              <div>
                <div className="text-[11px] font-bold text-[#6B7280]">{t.score}</div>
                <div className={`${t.comicFontClass} text-2xl text-[#141118]`}>{hud.score}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#6B7280]">{t.winStreakLabel}</div>
                <div className={`${t.comicFontClass} text-2xl text-[#2563EB]`}>{stats.winStreak}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#6B7280]">{t.bestStreakLabel}</div>
                <div className={`${t.comicFontClass} text-2xl text-[#DC2626]`}>{stats.bestWinStreak}</div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleStart}
                className={`comic-btn ${t.comicFontClass} flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FACC15] py-3 text-2xl leading-none text-[#141118] cursor-pointer`}
              >
                <RotateCcw className="h-5 w-5" />
                <span>{t.playAgain}</span>
              </button>
              <button
                type="button"
                onClick={handleReturnMenu}
                className="comic-btn flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-[#141118] cursor-pointer"
              >
                <span>{t.changeFighter}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
