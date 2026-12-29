import { Lock, Play, Swords, User, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { FIGHTER_ORDER, FIGHTER_SPECS, isFighterUnlocked, UNLOCK_STREAKS } from '../game/fighters';
import type { Language, TranslationPack } from '../game/i18n';
import type { Difficulty, FighterArchetype, GameConfig, GameMode, PlayerMode, SavedStats } from '../game/types';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TitleMenuProps {
  config: GameConfig;
  t: TranslationPack;
  stats: SavedStats;
  accountUserName: string | null;
  onOpenAuth: () => void;
  onLanguageChange: (lang: Language) => void;
  onConfigChange: (patch: Partial<GameConfig>) => void;
  onToggleMute: () => void;
  onStart: () => void;
}

function StatDots({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="h-2 w-2.5 rounded-[2px] border border-[#141118]"
          style={{ backgroundColor: i <= value ? color : '#E5DDD0' }}
        />
      ))}
    </div>
  );
}

const LEGEND_THEME: Partial<
  Record<
    FighterArchetype,
    {
      nameColor: string;
      badgeBg: string;
      barColor: string;
      ring: string;
      lockBg: string;
      lockBorder: string;
    }
  >
> = {
  barq: {
    nameColor: '#F87171',
    badgeBg: '#DC2626',
    barColor: '#EF4444',
    ring: '#EF4444',
    lockBg: '#7F1D1D',
    lockBorder: '#F87171',
  },
  zill: {
    nameColor: '#C084FC',
    badgeBg: '#7E22CE',
    barColor: '#A855F7',
    ring: '#A855F7',
    lockBg: '#3B0764',
    lockBorder: '#C084FC',
  },
  lahab: {
    nameColor: '#FB923C',
    badgeBg: '#C2410C',
    barColor: '#F97316',
    ring: '#F97316',
    lockBg: '#7C2D12',
    lockBorder: '#FB923C',
  },
  tannin: {
    nameColor: '#FACC15',
    badgeBg: '#047857',
    barColor: '#10B981',
    ring: '#FACC15',
    lockBg: '#064E3B',
    lockBorder: '#FACC15',
  },
};

export function TitleMenu({
  config,
  t,
  stats,
  accountUserName,
  onOpenAuth,
  onLanguageChange,
  onConfigChange,
  onToggleMute,
  onStart,
}: TitleMenuProps) {
  const showP2Selector = config.mode === 'duel' || config.playerMode === '2p';
  const [lockedHint, setLockedHint] = useState<string | null>(null);

  const handlePick = (slot: 'p1Archetype' | 'p2Archetype', id: FighterArchetype) => {
    const req = UNLOCK_STREAKS[id];
    if (req && !isFighterUnlocked(id, stats.unlockedFighters)) {
      const msg = `${t.fighters[id].name}: ${t.streakReqTemplate.replace('{n}', String(req))} (${Math.min(
        stats.winStreak,
        req
      )}/${req})`;
      setLockedHint(msg);
      window.setTimeout(() => setLockedHint(null), 2000);
      return;
    }
    onConfigChange({ [slot]: id });
  };

  const renderFighterCard = (slot: 'p1Archetype' | 'p2Archetype', id: FighterArchetype) => {
    const spec = FIGHTER_SPECS[id];
    const fText = t.fighters[id];
    const isP1 = slot === 'p1Archetype';
    const selected = isP1 ? config.p1Archetype === id : config.p2Archetype === id;
    const req = UNLOCK_STREAKS[id];
    const isLocked = Boolean(req && !isFighterUnlocked(id, stats.unlockedFighters));
    const legend = LEGEND_THEME[id];
    const progressWins = req ? Math.min(stats.winStreak, req) : 0;
    const progressPct = req ? Math.round((progressWins / req) * 100) : 0;
    const dotColor =
      !isP1 && id === config.p1Archetype ? '#DC2626' : legend ? legend.barColor : spec.primaryColor;

    return (
      <button
        key={id}
        type="button"
        onClick={() => handlePick(slot, id)}
        aria-disabled={isLocked}
        className={`comic-panel-sm relative flex flex-col items-start gap-1 rounded-xl p-2 text-start transition-transform ${
          isLocked
            ? 'bg-[#221E29] text-[#E5E0EB] opacity-95 cursor-not-allowed hover:bg-[#2B2534]'
            : selected
              ? isP1
                ? 'bg-[#DBEAFE] -translate-y-0.5 cursor-pointer'
                : 'bg-[#FEE2E2] -translate-y-0.5 cursor-pointer'
              : legend
                ? 'bg-[#18181B] text-[#FFF7E6] hover:bg-[#27272A] cursor-pointer'
                : 'bg-white text-[#141118] hover:bg-[#F3F4F6] cursor-pointer'
        }`}
        style={
          selected && !isLocked
            ? {
                boxShadow: `0 0 0 2px ${legend ? legend.ring : isP1 ? '#2563EB' : '#DC2626'}, 2px 3px 0 #141118`,
              }
            : undefined
        }
      >
        <div className="flex w-full items-center justify-between gap-1">
          <span
            className={`${t.comicFontClass} text-base sm:text-lg leading-none truncate`}
            style={{
              color: isLocked || (legend && !selected) ? legend?.nameColor ?? '#FFF7E6' : '#141118',
            }}
          >
            {fText.name}
          </span>
          {isLocked ? (
            <span
              className="flex h-4.5 w-4.5 items-center justify-center rounded-full border text-[#FFF7E6] shrink-0"
              style={{
                backgroundColor: legend?.lockBg ?? '#7F1D1D',
                borderColor: legend?.lockBorder ?? '#F87171',
              }}
            >
              <Lock className="h-2.5 w-2.5" />
            </span>
          ) : (
            <span
              className="h-3.5 w-3.5 rounded-full border-2 border-[#141118] shrink-0"
              style={{ backgroundColor: dotColor }}
            />
          )}
        </div>

        <span
          className={`text-[10px] font-bold leading-tight truncate w-full ${
            isLocked || (legend && !selected) ? 'text-[#D4D4D8]' : 'text-[#4B5563]'
          }`}
        >
          {fText.role}
        </span>

        {/* Weapon label */}
        <div
          className="flex w-full items-center gap-1 rounded-md border border-[#141118] px-1.5 py-0.5 text-[10px] font-extrabold"
          style={{
            backgroundColor: legend
              ? isLocked
                ? legend.lockBg
                : legend.badgeBg
              : '#FEF3C7',
            color: legend ? '#FFF7E6' : '#141118',
          }}
        >
          <Swords className="h-2.5 w-2.5 shrink-0" />
          <span className="truncate">{fText.weapon}</span>
        </div>

        {isLocked && req ? (
          <div className="mt-0.5 w-full space-y-1">
            <div className="flex items-center justify-between text-[9px] font-black text-[#F4F4F5]">
              <span>{t.lockedShort}</span>
              <span className="tabular-nums">
                {progressWins}/{req}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-sm border border-[#141118] bg-[#141118]">
              <div
                className="h-full transition-[width] duration-200"
                style={{ width: `${progressPct}%`, backgroundColor: legend?.barColor ?? '#EF4444' }}
              />
            </div>
            <div className="text-[9px] font-bold leading-tight text-[#D4D4D8]">
              {t.streakReqTemplate.replace('{n}', String(req))}
            </div>
          </div>
        ) : (
          <div
            className={`mt-0.5 space-y-0.5 text-[10px] font-bold ${
              legend && !selected ? 'text-[#E4E4E7]' : 'text-[#374151]'
            }`}
          >
            <div className="flex items-center gap-1">
              <span className="w-6">{t.statHp}</span>
              <StatDots value={spec.statBars.hp} color="#10B981" />
            </div>
            <div className="flex items-center gap-1">
              <span className="w-6">{t.statSpeed}</span>
              <StatDots value={spec.statBars.speed} color="#0EA5E9" />
            </div>
            <div className="flex items-center gap-1">
              <span className="w-6">{t.statPower}</span>
              <StatDots value={spec.statBars.power} color="#DC2626" />
            </div>
          </div>
        )}
      </button>
    );
  };

  return (
    <div
      dir={t.dir}
      className="fixed inset-0 z-20 flex flex-col items-center justify-start sm:justify-center overflow-y-auto bg-[rgba(20,17,24,0.62)] p-3 sm:p-4"
    >
      <div className="w-full max-w-[1080px] comic-panel halftone-dots rounded-2xl bg-[#FFF7E6] p-4 sm:p-5 my-auto">
        {/* Top Row: Title + Language Switcher & Mute */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b-2 border-[#141118]/15">
          <div>
            <h1
              className={`${t.comicFontClass} comic-text-stroke text-3xl sm:text-5xl leading-none text-[#FACC15]`}
            >
              {t.title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-bold text-[#3D3A47]">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              className={`comic-btn flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-black cursor-pointer max-w-[160px] ${
                accountUserName
                  ? 'bg-[#2563EB] text-[#FFF7E6]'
                  : 'bg-[#FFF7E6] text-[#141118]'
              }`}
            >
              <User className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{accountUserName ?? t.accountBtn}</span>
            </button>
            <LanguageSwitcher value={config.language} onChange={onLanguageChange} />
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={stats.muted ? t.unmute : t.mute}
              className="comic-btn flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF7E6] text-[#141118] cursor-pointer"
            >
              {stats.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mode, Players & Difficulty Selectors */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {/* Mode */}
          <div>
            <div className="mb-1 text-xs font-extrabold text-[#3D3A47]">{t.modeLabel}</div>
            <div className="flex gap-1.5">
              {([
                { id: 'duel', label: t.modeDuel },
                { id: 'waves', label: t.modeWaves },
              ] as { id: GameMode; label: string }[]).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onConfigChange({ mode: m.id })}
                  className={`comic-panel-sm flex-1 rounded-lg px-2 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    config.mode === m.id
                      ? 'bg-[#2563EB] text-[#FFF7E6]'
                      : 'bg-white text-[#141118] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Players */}
          <div>
            <div className="mb-1 text-xs font-extrabold text-[#3D3A47]">{t.playersLabel}</div>
            <div className="flex gap-1.5">
              {([
                { id: 'cpu', label: t.playersCpu },
                { id: '2p', label: t.players2p },
              ] as { id: PlayerMode; label: string }[]).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onConfigChange({ playerMode: p.id })}
                  className={`comic-panel-sm flex-1 rounded-lg px-2 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    config.playerMode === p.id
                      ? 'bg-[#DC2626] text-[#FFF7E6]'
                      : 'bg-white text-[#141118] hover:bg-[#FEE2E2]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <div className="mb-1 text-xs font-extrabold text-[#3D3A47]">{t.difficultyLabel}</div>
            <div className="flex gap-1.5">
              {([
                { id: 'easy', label: t.diffEasy },
                { id: 'medium', label: t.diffMedium },
                { id: 'hard', label: t.diffHard },
              ] as { id: Difficulty; label: string }[]).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onConfigChange({ difficulty: d.id })}
                  className={`comic-panel-sm flex-1 rounded-lg px-1.5 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    config.difficulty === d.id
                      ? 'bg-[#F59E0B] text-[#141118]'
                      : 'bg-white text-[#141118] hover:bg-[#FEF3C7]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Locked-character tap notice */}
        {lockedHint && (
          <div className="mt-2.5 rounded-lg border-2 border-[#141118] bg-[#FEE2E2] px-3 py-1.5 text-center text-xs font-black text-[#991B1B]">
            {lockedHint}
          </div>
        )}

        {/* Fighter Selection Grid (7 Fighters) */}
        <div className={`mt-3 grid grid-cols-1 gap-3 ${showP2Selector ? 'lg:grid-cols-2' : ''}`}>
          {/* Player 1 Picker */}
          <div>
            <div className="mb-1 text-xs font-extrabold text-[#2563EB]">{t.chooseP1}</div>
            <div
              className={`grid gap-1.5 ${
                showP2Selector ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {FIGHTER_ORDER.map((id) => renderFighterCard('p1Archetype', id))}
            </div>
          </div>

          {/* Player 2 / AI Picker */}
          {showP2Selector && (
            <div>
              <div className="mb-1 text-xs font-extrabold text-[#DC2626]">
                {config.playerMode === 'cpu' ? t.chooseCpu : t.chooseP2}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-1.5">
                {FIGHTER_ORDER.map((id) => renderFighterCard('p2Archetype', id))}
              </div>
            </div>
          )}
        </div>

        {/* Footer: Controls + Streak Record + Start Fight CTA */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-[#141118]/15">
          <div className="space-y-1 text-[11px] font-bold text-[#3D3A47]">
            <div>
              <span className="text-[#2563EB] font-black">{t.p1Label}:</span>{' '}
              WASD · F ({t.lightKey}) · G ({t.heavyKey}) · H ({t.blockKey}) · Space ({t.specialKey})
            </div>
            {config.playerMode === '2p' ? (
              <div>
                <span className="text-[#DC2626] font-black">{t.p2Label}:</span>{' '}
                Arrows · J ({t.lightKey}) · K ({t.heavyKey}) · L ({t.blockKey}) · Enter ({t.specialKey})
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-2.5 tabular-nums text-[#524C5C]">
              <span className="font-black text-[#991B1B]">
                {t.winStreakLabel}: {stats.winStreak}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.bestStreakLabel}: {stats.bestWinStreak}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.wins}: {stats.totalWins}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.bestCombo}: {stats.bestCombo}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.bestScore}: {stats.bestScore}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className={`comic-btn ${t.comicFontClass} flex items-center gap-2 rounded-xl bg-[#FACC15] px-7 py-2.5 text-2xl leading-none text-[#141118] cursor-pointer whitespace-nowrap`}
          >
            <Play className="h-5 w-5 fill-[#141118]" />
            <span>{t.startFight}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
