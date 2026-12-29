import type { Language } from './i18n';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

export type GameMode = 'duel' | 'waves';

export type PlayerMode = 'cpu' | '2p';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type FighterArchetype = 'fahd' | 'raad' | 'sakhr' | 'barq' | 'zill' | 'lahab' | 'tannin';

export type WeaponType =
  | 'katana'
  | 'nunchucks'
  | 'hammer'
  | 'red_katana'
  | 'scythe'
  | 'fire_sword'
  | 'dual_swords';

export type EnemyKind = 'thug' | 'boss';

export type ActionState =
  | 'idle'
  | 'walk'
  | 'light'
  | 'heavy'
  | 'special'
  | 'block'
  | 'dash'
  | 'hurt'
  | 'ko';

export interface FighterSpec {
  id: FighterArchetype;
  weapon: WeaponType;
  maxHp: number;
  speed: number;
  lightDmg: number;
  heavyDmg: number;
  specialDmg: number;
  lightRange: number;
  heavyRange: number;
  specialRadius: number;
  superGainMult: number;
  radius: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skinColor: string;
  hairColor: string;
  statBars: { hp: number; speed: number; power: number }; // 1..5
}

export interface FighterEntity {
  id: string;
  team: 'p1' | 'p2' | 'enemy';
  isCpu: boolean;
  archetype: FighterArchetype;
  weapon: WeaponType;
  enemyKind?: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingX: number;
  facingY: number;
  angle: number;
  radius: number;
  hp: number;
  maxHp: number;
  superMeter: number; // 0..100
  state: ActionState;
  stateTimer: number;
  stateDuration: number;
  attackHitIds: Set<string>;
  comboStep: number;
  comboCount: number;
  comboDecayTimer: number;
  maxCombo: number;
  dashCooldown: number;
  walkCycle: number;
  hurtFlash: number;
  invulnTimer: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skinColor: string;
  hairColor: string;
  // AI decision memory
  aiTimer: number;
  aiAction: 'approach' | 'strafe' | 'retreat' | 'block';
  aiStrafeDir: number;
  // Match stats
  score: number;
  kos: number;
}

export interface CrateEntity {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  radius: number;
  drop: 'heal' | 'rage' | 'none';
}

export interface PickupEntity {
  id: string;
  kind: 'heal' | 'rage';
  x: number;
  y: number;
  bobPhase: number;
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  life: number;
  kind: 'dust' | 'spark' | 'splinter' | 'ring';
  angle: number;
  spin: number;
}

export interface ComicCallout {
  text: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  accent: string;
  scale: number;
  rot: number;
  age: number;
  life: number;
  big: boolean;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  age: number;
  life: number;
}

export interface HudFighterSnapshot {
  archetype: FighterArchetype;
  hp: number;
  maxHp: number;
  superMeter: number;
  comboCount: number;
  score: number;
  roundsWon: number;
  isCpu: boolean;
  alive: boolean;
}

export type StagePhase = 'fighting' | 'advance' | 'scrolling';

export interface HudSnapshot {
  gameState: GameState;
  mode: GameMode;
  playerMode: PlayerMode;
  round: number;
  wave: number;
  stagePhase: StagePhase;
  timer: number;
  bannerText: string | null;
  winner: 'p1' | 'p2' | 'draw' | 'enemies' | null;
  bestCombo: number;
  score: number;
  p1: HudFighterSnapshot;
  p2: HudFighterSnapshot | null;
  enemiesRemaining: number;
  bossActive: boolean;
  muted: boolean;
}

export interface TouchInputState {
  dx: number;
  dy: number;
  light: boolean;
  heavy: boolean;
  block: boolean;
  special: boolean;
}

export interface GameConfig {
  language: Language;
  mode: GameMode;
  playerMode: PlayerMode;
  difficulty: Difficulty;
  p1Archetype: FighterArchetype;
  p2Archetype: FighterArchetype;
}

export interface SavedStats {
  language: Language;
  mode: GameMode;
  playerMode: PlayerMode;
  difficulty: Difficulty;
  p1Archetype: FighterArchetype;
  p2Archetype: FighterArchetype;
  muted: boolean;
  bestScore: number;
  bestCombo: number;
  bestWave: number;
  totalWins: number;
  wavesClearedTotal: number;
  barqUnlocked: boolean;
  winStreak: number;
  bestWinStreak: number;
  unlockedFighters: FighterArchetype[];
}
