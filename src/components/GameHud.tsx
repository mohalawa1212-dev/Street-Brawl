import { useCallback } from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';
import type { Language, TranslationPack } from '../game/i18n';
import type { HudSnapshot, TouchInputState } from '../game/types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { VirtualJoystick } from './VirtualJoystick';

interface GameHudProps {
  hud: HudSnapshot;
  language: Language;
  t: TranslationPack;
  onLanguageChange: (lang: Language) => void;
  onPause: () => void;
  onToggleMute: () => void;
  onTouchInput: (patch: Partial<TouchInputState>) => void;
}

export function GameHud({
  hud,
  language,
  t,
  onLanguageChange,
  onPause,
  onToggleMute,
  onTouchInput,
}: GameHudProps) {
  const p1Pct = Math.max(0, Math.min(100, (hud.p1.hp / Math.max(1, hud.p1.maxHp)) * 100));
  const p2Pct = hud.p2 ? Math.max(0, Math.min(100, (hud.p2.hp / Math.max(1, hud.p2.maxHp)) * 100)) : 0;
  const handleJoystickMove = useCallback(
    (dx: number, dy: number) => {
      onTouchInput({ dx, dy });
    },
    [onTouchInput]
  );

  return (
    <div dir={t.dir} className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Arcade Health & Timer Bar */}
      <div className="mx-auto flex w-full max-w-[1160px] items-start justify-between gap-2 sm:gap-4">
        {/* Player 1 Status */}
        <div className="w-[38%] max-w-[390px] space-y-1">
          <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#FFF7E6] comic-text-stroke">
            <span className="truncate">
              {t.p1Label} · {t.fighters[hud.p1.archetype].name}{' '}
              <span className="text-[10px] sm:text-xs text-[#FDE68A]">
                ({t.fighters[hud.p1.archetype].weapon})
              </span>
            </span>
            <span className="tabular-nums">{hud.p1.hp}/{hud.p1.maxHp}</span>
          </div>
          <div className="comic-panel-sm h-5 w-full overflow-hidden rounded-md bg-[#2A2633]">
            <div
              className="h-full bg-[#2563EB] transition-[width] duration-75"
              style={{ width: `${p1Pct}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2.5 flex-1 overflow-hidden rounded-sm border-2 border-[#141118] bg-[#2A2633]">
              <div
                className="h-full transition-[width] duration-100"
                style={{
                  width: `${hud.p1.superMeter}%`,
                  backgroundColor: hud.p1.superMeter >= 100 ? '#FACC15' : '#F59E0B',
                }}
              />
            </div>
            {hud.mode === 'duel' && (
              <div className="flex items-center gap-1">
                {[0, 1].map((i) => (
                  <span
                    key={i}
                    className={`h-3 w-3 rounded-full border-2 border-[#141118] ${
                      i < hud.p1.roundsWon ? 'bg-[#FACC15]' : 'bg-[#3F3A4A]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] font-black">
            {hud.p1.superMeter >= 100 && (
              <span className="comic-panel-sm rounded bg-[#FACC15] px-1.5 py-0.5 text-[#141118]">
                {t.superReady}
              </span>
            )}
            {hud.p1.comboCount >= 2 && (
              <span className="comic-panel-sm rounded bg-[#FFF7E6] px-1.5 py-0.5 text-[#2563EB] tabular-nums">
                {hud.p1.comboCount}x {t.comboWord}
              </span>
            )}
          </div>
        </div>

        {/* Center Clock / Round / Quick Controls */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="comic-panel flex items-center gap-2 rounded-xl bg-[#FFF7E6] px-3 sm:px-4 py-1 text-[#141118]">
            <span className="text-[11px] font-extrabold text-[#4B5563]">
              {hud.mode === 'duel' ? `${t.round} ${hud.round}` : `${t.wave} ${hud.wave}`}
            </span>
            <span className={`${t.comicFontClass} text-2xl sm:text-3xl leading-none tabular-nums`}>
              {hud.mode === 'duel' ? hud.timer : hud.enemiesRemaining}
            </span>
          </div>
          <div className="pointer-events-auto flex items-center gap-1">
            <div className="hidden sm:block">
              <LanguageSwitcher value={language} onChange={onLanguageChange} compact />
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? t.unmute : t.mute}
              className="comic-panel-sm flex h-7 w-7 items-center justify-center rounded-md bg-[#FFF7E6] text-[#141118] cursor-pointer hover:bg-[#FDE68A]"
            >
              {hud.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label={t.pause}
              className="comic-panel-sm flex h-7 w-7 items-center justify-center rounded-md bg-[#FFF7E6] text-[#141118] cursor-pointer hover:bg-[#FDE68A]"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Player 2 / AI / Wave Score */}
        <div className="w-[38%] max-w-[390px] space-y-1">
          {hud.p2 ? (
            <>
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#FFF7E6] comic-text-stroke">
                <span className="tabular-nums">{hud.p2.hp}/{hud.p2.maxHp}</span>
                <span className="truncate">
                  {hud.p2.isCpu ? t.cpuLabel : t.p2Label} · {t.fighters[hud.p2.archetype].name}{' '}
                  <span className="text-[10px] sm:text-xs text-[#FDE68A]">
                    ({t.fighters[hud.p2.archetype].weapon})
                  </span>
                </span>
              </div>
              <div className="comic-panel-sm h-5 w-full overflow-hidden rounded-md bg-[#2A2633]">
                <div
                  className="h-full bg-[#DC2626] ms-auto transition-[width] duration-75"
                  style={{ width: `${p2Pct}%` }}
                />
              </div>
              <div className="flex items-center gap-2">
                {hud.mode === 'duel' && (
                  <div className="flex items-center gap-1">
                    {[0, 1].map((i) => (
                      <span
                        key={i}
                        className={`h-3 w-3 rounded-full border-2 border-[#141118] ${
                          i < hud.p2!.roundsWon ? 'bg-[#FACC15]' : 'bg-[#3F3A4A]'
                        }`}
                      />
                    ))}
                  </div>
                )}
                <div className="h-2.5 flex-1 overflow-hidden rounded-sm border-2 border-[#141118] bg-[#2A2633]">
                  <div
                    className="h-full ms-auto transition-[width] duration-100"
                    style={{
                      width: `${hud.p2.superMeter}%`,
                      backgroundColor: hud.p2.superMeter >= 100 ? '#FACC15' : '#FB923C',
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-end">
              <div className="comic-panel-sm rounded-lg bg-[#FFF7E6] px-3 py-1 text-right">
                <div className="text-[10px] font-extrabold text-[#4B5563]">{t.score}</div>
                <div className={`${t.comicFontClass} text-2xl leading-none text-[#141118] tabular-nums`}>
                  {hud.score}
                </div>
              </div>
              {hud.bossActive && (
                <div className="mt-1 comic-panel-sm rounded bg-[#DC2626] px-2 py-0.5 text-[11px] font-black text-[#FFF7E6]">
                  {t.bossName}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dramatic Mid-Screen Round / Wave Banner */}
      {hud.bannerText && (
        <div className="mx-auto my-auto flex items-center justify-center">
          <div
            className={`${t.comicFontClass} comic-text-stroke-lg -rotate-2 text-5xl sm:text-7xl text-[#FACC15]`}
          >
            {hud.bannerText}
          </div>
        </div>
      )}

      {/* Subtle street-advance cue while waiting for player to walk to the end of the street */}
      {hud.mode === 'waves' && hud.gameState === 'PLAYING' && hud.stagePhase === 'advance' && !hud.bannerText && (
        <div className="mx-auto mt-auto mb-3 flex items-center justify-center">
          <div className="comic-panel-sm rounded-lg bg-[#FACC15] px-4 py-1.5 text-sm sm:text-base font-black text-[#141118] animate-bounce">
            {t.goAdvance}
          </div>
        </div>
      )}

      {/* Bottom Desktop Key Hint + Mobile Touch Controls */}
      <div className="flex items-end justify-between">
        <div className="hidden md:flex w-full items-center justify-center">
          <div className="rounded-md bg-[rgba(20,17,24,0.68)] px-3 py-1 text-[11px] font-bold text-[#FFF7E6]">
            {t.hintShort}
          </div>
        </div>

        {/* Touch Joystick & Action Buttons (mobile/narrow only) */}
        <div dir="ltr" className="pointer-events-auto flex md:hidden w-full items-end justify-between gap-4 px-1 pb-2">
          <VirtualJoystick onMove={handleJoystickMove} size={118} />

          <div className="grid grid-cols-2 gap-2 touch-none select-none">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onTouchInput({ light: true });
              }}
              className="comic-panel-sm rounded-xl bg-[#2563EB] px-4 py-3.5 text-xs font-black text-[#FFF7E6] active:scale-95 touch-none select-none"
            >
              {t.lightKey}
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onTouchInput({ heavy: true });
              }}
              className="comic-panel-sm rounded-xl bg-[#DC2626] px-4 py-3.5 text-xs font-black text-[#FFF7E6] active:scale-95 touch-none select-none"
            >
              {t.heavyKey}
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                onTouchInput({ block: true });
              }}
              onPointerUp={() => onTouchInput({ block: false })}
              onPointerCancel={() => onTouchInput({ block: false })}
              onLostPointerCapture={() => onTouchInput({ block: false })}
              className="comic-panel-sm rounded-xl bg-[#0EA5E9] px-4 py-3.5 text-xs font-black text-[#FFF7E6] active:scale-95 touch-none select-none"
            >
              {t.blockKey}
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onTouchInput({ special: true });
              }}
              className={`comic-panel-sm rounded-xl px-4 py-3.5 text-xs font-black active:scale-95 touch-none select-none ${
                hud.p1.superMeter >= 100
                  ? 'bg-[#FACC15] text-[#141118] ring-2 ring-[#FFF7E6]'
                  : 'bg-[#FACC15]/80 text-[#141118]'
              }`}
            >
              {t.specialKey}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
