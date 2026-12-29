import { ArcadeAudio } from './audio';
import { BASE_FIGHTERS, FIGHTER_SPECS, isFighterUnlocked, P2_ALT_PALETTE, THUG_PALETTES } from './fighters';
import { TRANSLATIONS, type Language } from './i18n';
import {
  ARENA_BOTTOM,
  ARENA_LEFT,
  ARENA_RIGHT,
  ARENA_TOP,
  ComicStreetRenderer,
  DISTRICT_COUNT,
  EXIT_CENTER_HALF_H,
  EXIT_CENTER_Y,
  WORLD_H,
  WORLD_W,
} from './renderer';
import type {
  ComicCallout,
  CrateEntity,
  Difficulty,
  FighterArchetype,
  FighterEntity,
  GameConfig,
  GameMode,
  GameState,
  HudSnapshot,
  Particle,
  PickupEntity,
  Shockwave,
  StagePhase,
  TouchInputState,
} from './types';

interface InputSample {
  dx: number;
  dy: number;
  light: boolean;
  heavy: boolean;
  block: boolean;
  special: boolean;
}

const ROUND_TIME = 90;
const BEST_OF_WINS = 2;

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onMatchFinished: (result: { bestScore: number; bestCombo: number; bestWave: number; won: boolean }) => void;
  onStreakWin?: () => void;
  onStreakLoss?: () => void;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class StreetBrawlEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: ComicStreetRenderer;
  private audio = new ArcadeAudio();
  private callbacks: EngineCallbacks;

  private config: GameConfig;
  private unlockedFighters: FighterArchetype[] = [...BASE_FIGHTERS];
  private state: GameState = 'TITLE_MENU';
  private fighters: FighterEntity[] = [];
  private crates: CrateEntity[] = [];
  private pickups: PickupEntity[] = [];
  private particles: Particle[] = [];
  private callouts: ComicCallout[] = [];
  private shockwaves: Shockwave[] = [];

  private round = 1;
  private p1Wins = 0;
  private p2Wins = 0;
  private wave = 1;
  private stagePhase: StagePhase = 'fighting';
  private scrollOffset = 0;
  private scrollProgress = 0;
  private readonly scrollDuration = 1.25;
  private scrollStartXs = new Map<string, number>();
  private nextCrates: CrateEntity[] = [];
  private timer = ROUND_TIME;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private summaryTimer = 0;
  private winner: 'p1' | 'p2' | 'draw' | 'enemies' | null = null;
  private totalScore = 0;
  private sessionBestCombo = 0;

  private hitStopTimer = 0;
  private shakeMag = 0;
  private flashAlpha = 0;
  private flashColor = '#FFF7E6';

  private keys = new Set<string>();
  private justPressed = new Set<string>();
  private touchP1: TouchInputState = { dx: 0, dy: 0, light: false, heavy: false, block: false, special: false };

  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitCooldown = 0;
  private resizeObserver: ResizeObserver;
  private nextId = 1;

  constructor(
    canvas: HTMLCanvasElement,
    initialConfig: GameConfig,
    muted: boolean,
    callbacks: EngineCallbacks,
    initialUnlocked: FighterArchetype[] = BASE_FIGHTERS
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.renderer = new ComicStreetRenderer();
    this.config = { ...initialConfig };
    this.unlockedFighters = [...initialUnlocked];
    this.audio.setMuted(muted);
    this.callbacks = callbacks;

    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    this.setupAttractScene();
    this.emitHud();

    this.lastTime = performance.now();
    this.tick();
  }

  private resize() {
    const parent = this.canvas.parentElement;
    const w = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
    const h = Math.max(1, parent ? parent.clientHeight : window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }
    this.keys.add(code);

    if (code === 'Escape' || code === 'KeyP') {
      if (this.state === 'PLAYING') this.setPaused(true);
      else if (this.state === 'PAUSED') this.setPaused(false);
    } else if (code === 'KeyM') {
      this.setMuted(!this.audio.isMuted());
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onBlur = () => {
    this.keys.clear();
    this.justPressed.clear();
  };

  // --- Public API for React UI ---

  public updateConfig(patch: Partial<GameConfig>) {
    const next = { ...this.config, ...patch };
    if (!isFighterUnlocked(next.p1Archetype, this.unlockedFighters)) {
      next.p1Archetype = 'fahd';
    }
    if (!isFighterUnlocked(next.p2Archetype, this.unlockedFighters)) {
      next.p2Archetype = 'raad';
    }
    this.config = next;
    if (this.state === 'TITLE_MENU') {
      this.setupAttractScene();
    }
    this.emitHud();
  }

  public setUnlockedFighters(unlocked: FighterArchetype[]) {
    this.unlockedFighters = [...unlocked];
  }

  public notifyFighterUnlocked(id: FighterArchetype) {
    const pack = TRANSLATIONS[this.config.language];
    const spec = FIGHTER_SPECS[id];
    const fText = pack.fighters[id];
    const banner = pack.unlockBannerTemplate
      .replace('{name}', fText.name)
      .replace('{weapon}', fText.weapon);
    const burstColor = spec.accentColor;

    this.audio.playUnlockFanfare();
    this.showBanner(banner, 3.0);
    this.flashColor = burstColor;
    this.flashAlpha = 0.4;
    this.shakeMag = Math.max(this.shakeMag, 14);
    const p1 = this.fighters.find((f) => f.team === 'p1');
    if (p1) {
      this.shockwaves.push({
        x: p1.x,
        y: p1.y,
        radius: 26,
        maxRadius: 245,
        color: burstColor,
        age: 0,
        life: 0.68,
      });
      this.spawnParticles(p1.x, p1.y, 18, burstColor, 'spark', 290);
      this.spawnParticles(p1.x, p1.y, 12, '#FFF7E6', 'spark', 230);
    }
    this.emitHud();
  }

  public setLanguage(language: Language) {
    this.config.language = language;
    this.emitHud();
  }

  public setMuted(muted: boolean) {
    this.audio.setMuted(muted);
    this.emitHud();
  }

  public setTouchInput(next: Partial<TouchInputState>) {
    this.touchP1 = { ...this.touchP1, ...next };
  }

  public startMatch() {
    this.round = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.wave = 1;
    this.stagePhase = 'fighting';
    this.scrollOffset = 0;
    this.scrollProgress = 0;
    this.nextCrates = [];
    this.scrollStartXs.clear();
    this.totalScore = 0;
    this.sessionBestCombo = 0;
    this.winner = null;
    this.state = 'PLAYING';
    this.setupArenaForCurrentStage();
    this.audio.playBell();
    this.showBanner(TRANSLATIONS[this.config.language].fight, 1.0);
    this.emitHud();
  }

  public setPaused(paused: boolean) {
    if (this.state !== 'PLAYING' && this.state !== 'PAUSED') return;
    this.state = paused ? 'PAUSED' : 'PLAYING';
    this.keys.clear();
    this.emitHud();
  }

  public returnToMenu() {
    this.state = 'TITLE_MENU';
    this.stagePhase = 'fighting';
    this.scrollOffset = 0;
    this.scrollProgress = 0;
    this.nextCrates = [];
    this.scrollStartXs.clear();
    this.winner = null;
    this.bannerText = null;
    this.keys.clear();
    this.setupAttractScene();
    this.emitHud();
  }

  private setupAttractScene() {
    this.particles = [];
    this.callouts = [];
    this.shockwaves = [];
    this.pickups = [];
    this.fighters = [
      this.createPlayerFighter('p1', this.config.p1Archetype, 360, 420, false, false),
      this.createPlayerFighter('p2', this.config.p2Archetype, WORLD_W - 360, 420, true, true),
    ];
    this.fighters[1].angle = Math.PI;
    this.fighters[1].facingX = -1;
    this.spawnCrates(2);
  }

  private setupArenaForCurrentStage() {
    this.particles = [];
    this.callouts = [];
    this.shockwaves = [];
    this.pickups = [];
    this.timer = ROUND_TIME;
    this.hitStopTimer = 0;
    this.shakeMag = 0;
    this.flashAlpha = 0;

    if (this.config.mode === 'duel') {
      const p1 = this.createPlayerFighter('p1', this.config.p1Archetype, 310, 415, false, false);
      const p2 = this.createPlayerFighter(
        'p2',
        this.config.p2Archetype,
        WORLD_W - 310,
        415,
        this.config.playerMode === 'cpu',
        true
      );
      p2.angle = Math.PI;
      p2.facingX = -1;
      this.fighters = [p1, p2];
      this.spawnCrates(3);
    } else {
      // Street waves mode: keep player HP partially restored between waves
      const existingP1 = this.fighters.find((f) => f.team === 'p1');
      const existingP2 = this.fighters.find((f) => f.team === 'p2');
      const p1 = this.createPlayerFighter('p1', this.config.p1Archetype, 320, 415, false, false);
      if (this.wave > 1 && existingP1 && existingP1.state !== 'ko') {
        p1.hp = Math.min(p1.maxHp, existingP1.hp + Math.round(p1.maxHp * 0.35));
        p1.superMeter = existingP1.superMeter;
        p1.score = existingP1.score;
        p1.maxCombo = existingP1.maxCombo;
      }
      this.fighters = [p1];
      if (this.config.playerMode === '2p') {
        const p2 = this.createPlayerFighter('p2', this.config.p2Archetype, 320, 505, false, true);
        if (this.wave > 1 && existingP2 && existingP2.state !== 'ko') {
          p2.hp = Math.min(p2.maxHp, existingP2.hp + Math.round(p2.maxHp * 0.35));
          p2.superMeter = existingP2.superMeter;
          p2.score = existingP2.score;
          p2.maxCombo = existingP2.maxCombo;
        }
        this.fighters.push(p2);
      }
      this.spawnWaveEnemies(this.wave);
      this.spawnCrates(3);
    }
  }

  private createPlayerFighter(
    team: 'p1' | 'p2',
    archetype: FighterArchetype,
    x: number,
    y: number,
    isCpu: boolean,
    useAltPalette: boolean
  ): FighterEntity {
    const spec = FIGHTER_SPECS[archetype];
    const pal =
      useAltPalette && archetype === this.config.p1Archetype
        ? P2_ALT_PALETTE
        : team === 'p2' && useAltPalette
          ? { primaryColor: spec.primaryColor, secondaryColor: spec.secondaryColor, accentColor: spec.accentColor }
          : { primaryColor: spec.primaryColor, secondaryColor: spec.secondaryColor, accentColor: spec.accentColor };

    return {
      id: `${team}-${this.nextId++}`,
      team,
      isCpu,
      archetype,
      weapon: spec.weapon,
      x,
      y,
      vx: 0,
      vy: 0,
      facingX: team === 'p1' ? 1 : -1,
      facingY: 0,
      angle: team === 'p1' ? 0 : Math.PI,
      radius: spec.radius,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      superMeter: 0,
      state: 'idle',
      stateTimer: 0,
      stateDuration: 0,
      attackHitIds: new Set(),
      comboStep: 0,
      comboCount: 0,
      comboDecayTimer: 0,
      maxCombo: 0,
      dashCooldown: 0,
      walkCycle: 0,
      hurtFlash: 0,
      invulnTimer: 0,
      primaryColor: pal.primaryColor,
      secondaryColor: pal.secondaryColor,
      accentColor: pal.accentColor,
      skinColor: spec.skinColor,
      hairColor: spec.hairColor,
      aiTimer: 0.4,
      aiAction: 'approach',
      aiStrafeDir: 1,
      score: 0,
      kos: 0,
    };
  }

  private spawnWaveEnemies(waveNum: number) {
    const isBossWave = waveNum % 3 === 0;
    const thugCount = Math.min(5, 2 + Math.floor(waveNum * 0.75) + (this.config.playerMode === '2p' ? 1 : 0));
    const diffScale = this.config.difficulty === 'easy' ? 0.8 : this.config.difficulty === 'hard' ? 1.25 : 1;

    for (let i = 0; i < thugCount; i++) {
      const pal = THUG_PALETTES[(i + waveNum) % THUG_PALETTES.length];
      const spawnY = ARENA_TOP + 90 + (i / Math.max(1, thugCount - 1)) * (ARENA_BOTTOM - ARENA_TOP - 170);
      const maxHp = Math.round((62 + waveNum * 14) * diffScale);
      this.fighters.push({
        id: `thug-${this.nextId++}`,
        team: 'enemy',
        isCpu: true,
        archetype: 'fahd',
        weapon: 'katana',
        enemyKind: 'thug',
        x: WORLD_W - 150 - (i % 2) * 80,
        y: spawnY,
        vx: 0,
        vy: 0,
        facingX: -1,
        facingY: 0,
        angle: Math.PI,
        radius: 25,
        hp: maxHp,
        maxHp,
        superMeter: 0,
        state: 'idle',
        stateTimer: 0,
        stateDuration: 0,
        attackHitIds: new Set(),
        comboStep: 0,
        comboCount: 0,
        comboDecayTimer: 0,
        maxCombo: 0,
        dashCooldown: 0,
        walkCycle: Math.random() * 6,
        hurtFlash: 0,
        invulnTimer: 0,
        primaryColor: pal.primary,
        secondaryColor: pal.secondary,
        accentColor: pal.accent,
        skinColor: pal.skin,
        hairColor: pal.hair,
        aiTimer: 0.25 + Math.random() * 0.4,
        aiAction: 'approach',
        aiStrafeDir: Math.random() > 0.5 ? 1 : -1,
        score: 0,
        kos: 0,
      });
    }

    if (isBossWave) {
      const bossHp = Math.round((210 + waveNum * 40) * diffScale);
      this.fighters.push({
        id: `boss-${this.nextId++}`,
        team: 'enemy',
        isCpu: true,
        archetype: 'sakhr',
        weapon: 'hammer',
        enemyKind: 'boss',
        x: WORLD_W - 180,
        y: (ARENA_TOP + ARENA_BOTTOM) * 0.5,
        vx: 0,
        vy: 0,
        facingX: -1,
        facingY: 0,
        angle: Math.PI,
        radius: 36,
        hp: bossHp,
        maxHp: bossHp,
        superMeter: 0,
        state: 'idle',
        stateTimer: 0,
        stateDuration: 0,
        attackHitIds: new Set(),
        comboStep: 0,
        comboCount: 0,
        comboDecayTimer: 0,
        maxCombo: 0,
        dashCooldown: 0,
        walkCycle: 0,
        hurtFlash: 0,
        invulnTimer: 0,
        primaryColor: '#1F2937',
        secondaryColor: '#111827',
        accentColor: '#F59E0B',
        skinColor: '#C48A62',
        hairColor: '#141118',
        aiTimer: 0.35,
        aiAction: 'approach',
        aiStrafeDir: 1,
        score: 0,
        kos: 0,
      });
      this.showBanner(TRANSLATIONS[this.config.language].bossAlert, 1.5);
    }
  }

  private buildCrates(count: number): CrateEntity[] {
    const out: CrateEntity[] = [];
    const spots: [number, number, 'heal' | 'rage' | 'none'][] = [
      [WORLD_W * 0.5, ARENA_TOP + 84, 'heal'],
      [WORLD_W * 0.5, ARENA_BOTTOM - 94, 'rage'],
      [ARENA_LEFT + 140, ARENA_BOTTOM - 108, 'heal'],
    ];
    for (let i = 0; i < Math.min(count, spots.length); i++) {
      out.push({
        id: `crate-${this.nextId++}`,
        x: spots[i][0],
        y: spots[i][1],
        hp: 2,
        maxHp: 2,
        hitFlash: 0,
        radius: 23,
        drop: spots[i][2],
      });
    }
    return out;
  }

  private spawnCrates(count: number) {
    this.crates = this.buildCrates(count);
  }

  private showBanner(text: string, duration: number) {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  private spawnCallout(
    text: string,
    x: number,
    y: number,
    color: string,
    accent: string,
    big = false
  ) {
    this.callouts.push({
      text,
      x: x + (Math.random() - 0.5) * 26,
      y: y - 24,
      vy: big ? -42 : -62,
      color,
      accent,
      scale: big ? 1.15 : 0.92,
      rot: (Math.random() - 0.5) * 0.24,
      age: 0,
      life: big ? 1.05 : 0.65,
      big,
    });
  }

  private spawnParticles(x: number, y: number, count: number, color: string, kind: Particle['kind'], speed = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: kind === 'spark' ? 9 + Math.random() * 6 : kind === 'splinter' ? 9 + Math.random() * 7 : 7 + Math.random() * 7,
        color,
        age: 0,
        life: kind === 'spark' ? 0.25 + Math.random() * 0.14 : 0.4 + Math.random() * 0.28,
        kind,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 10,
      });
    }
  }

  private samplePlayer1Input(): InputSample {
    let dx = this.touchP1.dx;
    let dy = this.touchP1.dy;
    if (this.keys.has('KeyA') || (this.config.playerMode === 'cpu' && this.keys.has('ArrowLeft'))) dx -= 1;
    if (this.keys.has('KeyD') || (this.config.playerMode === 'cpu' && this.keys.has('ArrowRight'))) dx += 1;
    if (this.keys.has('KeyW') || (this.config.playerMode === 'cpu' && this.keys.has('ArrowUp'))) dy -= 1;
    if (this.keys.has('KeyS') || (this.config.playerMode === 'cpu' && this.keys.has('ArrowDown'))) dy += 1;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    const light =
      this.justPressed.has('KeyF') ||
      this.touchP1.light ||
      (this.config.playerMode === 'cpu' && this.justPressed.has('KeyJ'));
    const heavy =
      this.justPressed.has('KeyG') ||
      this.touchP1.heavy ||
      (this.config.playerMode === 'cpu' && this.justPressed.has('KeyK'));
    const block =
      this.keys.has('KeyH') ||
      this.touchP1.block ||
      (this.config.playerMode === 'cpu' && this.keys.has('KeyL'));
    const special =
      this.justPressed.has('Space') ||
      this.touchP1.special ||
      (this.config.playerMode === 'cpu' && this.justPressed.has('Enter'));

    // One-shot clear for touch action triggers
    this.touchP1.light = false;
    this.touchP1.heavy = false;
    this.touchP1.special = false;
    return { dx, dy, light, heavy, block, special };
  }

  private samplePlayer2Input(): InputSample {
    let dx = 0;
    let dy = 0;
    if (this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('ArrowRight')) dx += 1;
    if (this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('ArrowDown')) dy += 1;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    return {
      dx,
      dy,
      light: this.justPressed.has('KeyJ'),
      heavy: this.justPressed.has('KeyK'),
      block: this.keys.has('KeyL'),
      special: this.justPressed.has('Enter') || this.justPressed.has('NumpadEnter'),
    };
  }

  private computeAiInput(f: FighterEntity, dt: number): InputSample {
    const out: InputSample = { dx: 0, dy: 0, light: false, heavy: false, block: false, special: false };
    const targets = this.fighters.filter(
      (other) =>
        other.id !== f.id &&
        other.state !== 'ko' &&
        (f.team === 'enemy' ? other.team === 'p1' || other.team === 'p2' : other.team !== f.team)
    );
    if (targets.length === 0) return out;

    // Pick closest living opponent
    let target = targets[0];
    let bestD = Math.hypot(target.x - f.x, target.y - f.y);
    for (let i = 1; i < targets.length; i++) {
      const d = Math.hypot(targets[i].x - f.x, targets[i].y - f.y);
      if (d < bestD) {
        bestD = d;
        target = targets[i];
      }
    }

    const dx = target.x - f.x;
    const dy = target.y - f.y;
    const nx = bestD > 1 ? dx / bestD : 1;
    const ny = bestD > 1 ? dy / bestD : 0;

    const diffFactor = this.config.difficulty === 'easy' ? 0.52 : this.config.difficulty === 'hard' ? 1.15 : 0.85;

    f.aiTimer -= dt;
    if (f.aiTimer <= 0) {
      f.aiTimer = (0.32 + Math.random() * 0.42) / diffFactor;
      const roll = Math.random();
      if (bestD < 95 && (target.state === 'light' || target.state === 'heavy') && roll < 0.36 * diffFactor) {
        f.aiAction = 'block';
      } else if (bestD > 165) {
        f.aiAction = 'approach';
      } else if (roll < 0.25) {
        f.aiAction = 'strafe';
        f.aiStrafeDir = Math.random() > 0.5 ? 1 : -1;
      } else if (roll < 0.38 && f.hp < f.maxHp * 0.45) {
        f.aiAction = 'retreat';
      } else {
        f.aiAction = 'approach';
      }
    }

    if (f.aiAction === 'approach') {
      out.dx = nx;
      out.dy = ny;
    } else if (f.aiAction === 'strafe') {
      out.dx = -ny * f.aiStrafeDir + nx * 0.25;
      out.dy = nx * f.aiStrafeDir + ny * 0.25;
    } else if (f.aiAction === 'retreat') {
      out.dx = -nx;
      out.dy = -ny;
    } else if (f.aiAction === 'block') {
      out.block = true;
    }

    // Trigger attacks when in comfortable reach
    const attackRange = f.enemyKind === 'boss' ? 110 : 88;
    if (bestD < attackRange && Math.random() < 0.065 * diffFactor) {
      if (f.superMeter >= 100 && Math.random() < 0.65) {
        out.special = true;
      } else if (Math.random() < 0.35) {
        out.heavy = true;
      } else {
        out.light = true;
      }
    }
    return out;
  }

  private tick = () => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    if (this.state === 'TITLE_MENU') {
      // Gentle living attract animation on the street canvas
      for (const f of this.fighters) {
        f.walkCycle += dt * 0.4;
      }
    } else if (this.state === 'PLAYING') {
      this.stepSimulation(dt);
    } else if (this.state === 'ROUND_SUMMARY') {
      this.updateEffects(dt);
      this.summaryTimer -= dt;
      if (this.summaryTimer <= 0) {
        if (this.config.mode === 'duel') {
          this.round += 1;
          this.state = 'PLAYING';
          this.setupArenaForCurrentStage();
          this.audio.playBell();
          this.showBanner(TRANSLATIONS[this.config.language].fight, 1.0);
        } else {
          this.wave += 1;
          this.state = 'PLAYING';
          this.setupArenaForCurrentStage();
          this.audio.playBell();
          this.showBanner(`${TRANSLATIONS[this.config.language].wave} ${this.wave}`, 1.2);
        }
        this.emitHud();
      }
    }

    this.justPressed.clear();

    // Render current comic arena frame
    const sx = (Math.random() - 0.5) * 2 * this.shakeMag;
    const sy = (Math.random() - 0.5) * 2 * this.shakeMag;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.render(this.ctx, this.canvas.width / dpr, this.canvas.height / dpr, {
      time: this.elapsed,
      shakeX: sx,
      shakeY: sy,
      fighters: this.fighters,
      crates: this.crates,
      nextCrates: this.nextCrates,
      pickups: this.pickups,
      particles: this.particles,
      callouts: this.callouts,
      shockwaves: this.shockwaves,
      lang: this.config.language,
      t: TRANSLATIONS[this.config.language],
      flashAlpha: this.flashAlpha,
      flashColor: this.flashColor,
      districtIndex: this.config.mode === 'waves' ? (this.wave - 1) % DISTRICT_COUNT : 0,
      nextDistrictIndex: this.config.mode === 'waves' ? this.wave % DISTRICT_COUNT : 0,
      scrollOffset: this.scrollOffset,
      exitOpen: this.config.mode === 'waves' && this.state === 'PLAYING' && this.stagePhase === 'advance',
    });

    this.frameId = requestAnimationFrame(this.tick);
  };

  private stepSimulation(dt: number) {
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerText = null;
    }

    this.updateEffects(dt);

    // Smooth camera pan across into the next street block
    if (this.config.mode === 'waves' && this.stagePhase === 'scrolling') {
      this.scrollProgress = Math.min(1, this.scrollProgress + dt / this.scrollDuration);
      const t = this.scrollProgress;
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.scrollOffset = ease * WORLD_W;

      for (const f of this.fighters) {
        if (f.team === 'enemy' || f.state === 'ko') continue;
        const startX = this.scrollStartXs.get(f.id) ?? f.x;
        const targetX = f.team === 'p1' ? 235 : 175;
        f.x = startX + (targetX - startX) * ease;
        f.vx = 0;
        f.vy = 0;
        f.state = 'walk';
        f.facingX = 1;
        f.facingY = 0;
        f.angle = 0;
        f.walkCycle += dt * 1.15;
      }

      if (this.scrollProgress >= 1) {
        this.completeStreetScroll();
      }
      return;
    }

    // Hit-stop freeze frame makes strikes feel heavy and authentic
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      return;
    }

    // Countdown timer in Duel mode
    if (this.config.mode === 'duel') {
      this.timer = Math.max(0, this.timer - dt);
      if (this.timer <= 0) {
        this.resolveTimeUp();
        return;
      }
    }

    // Update each fighter
    for (const f of this.fighters) {
      if (f.state === 'ko') continue;
      f.hurtFlash = Math.max(0, f.hurtFlash - dt);
      f.invulnTimer = Math.max(0, f.invulnTimer - dt);
      f.dashCooldown = Math.max(0, f.dashCooldown - dt);
      if (f.comboDecayTimer > 0) {
        f.comboDecayTimer -= dt;
        if (f.comboDecayTimer <= 0) f.comboCount = 0;
      }

      const input = f.isCpu
        ? this.computeAiInput(f, dt)
        : f.team === 'p1'
          ? this.samplePlayer1Input()
          : this.samplePlayer2Input();

      const spec = FIGHTER_SPECS[f.archetype];
      const baseSpeed = f.enemyKind === 'thug' ? 195 : f.enemyKind === 'boss' ? 185 : spec.speed;

      // Active state timer countdown
      if (f.stateTimer > 0) {
        f.stateTimer -= dt;

        // Check active attack hitboxes in the middle strike window
        if (f.state === 'light' || f.state === 'heavy' || f.state === 'special') {
          const progress = 1 - f.stateTimer / Math.max(0.01, f.stateDuration);
          if (progress >= 0.2 && progress <= 0.7) {
            this.resolveAttackHits(f, spec);
          }
        }

        if (f.stateTimer <= 0) {
          f.state = 'idle';
          f.attackHitIds.clear();
        }
      }

      // Accept actions when idle / walk / blocking
      const canAct = f.state === 'idle' || f.state === 'walk' || f.state === 'block';
      if (canAct) {
        if (input.special && f.superMeter >= 100) {
          f.superMeter = 0;
          f.state = 'special';
          f.stateDuration = 0.44;
          f.stateTimer = 0.44;
          f.attackHitIds.clear();
          f.invulnTimer = 0.42;
          f.vx *= 0.2;
          f.vy *= 0.2;
          const isLegendWeapon =
            f.team !== 'enemy' &&
            (f.weapon === 'red_katana' ||
              f.weapon === 'scythe' ||
              f.weapon === 'fire_sword' ||
              f.weapon === 'dual_swords');
          const legendColor =
            f.weapon === 'scythe'
              ? '#A855F7'
              : f.weapon === 'fire_sword'
                ? '#F97316'
                : f.weapon === 'dual_swords'
                  ? '#10B981'
                  : f.weapon === 'red_katana'
                    ? '#EF4444'
                    : f.accentColor;
          this.audio.playSpecial();
          this.shockwaves.push({
            x: f.x,
            y: f.y,
            radius: 22,
            maxRadius: spec.specialRadius + (isLegendWeapon ? 64 : 36),
            color: isLegendWeapon ? legendColor : f.accentColor,
            age: 0,
            life: isLegendWeapon ? 0.56 : 0.42,
          });
          if (isLegendWeapon) {
            this.spawnParticles(f.x, f.y, 18, legendColor, 'spark', 320);
            this.spawnParticles(f.x, f.y, 10, f.weapon === 'dual_swords' ? '#FACC15' : '#FFF7E6', 'spark', 265);
          } else if (f.team !== 'enemy' && f.weapon === 'hammer') {
            this.spawnParticles(f.x, f.y + 8, 12, '#D6C7B2', 'dust', 190);
          }
          this.flashColor = isLegendWeapon ? legendColor : f.accentColor;
          this.flashAlpha = isLegendWeapon ? 0.34 : 0.28;
          this.shakeMag = Math.max(this.shakeMag, isLegendWeapon ? 17 : 12);
          this.spawnCallout(
            pickRandom(TRANSLATIONS[this.config.language].impacts.special),
            f.x,
            f.y - 16,
            '#FFF7E6',
            isLegendWeapon ? legendColor : f.accentColor,
            true
          );
        } else if (input.heavy) {
          f.state = 'heavy';
          f.stateDuration =
            f.team !== 'enemy' && f.weapon === 'hammer'
              ? 0.4
              : f.team !== 'enemy' && (f.weapon === 'dual_swords' || f.weapon === 'red_katana')
                ? 0.3
                : f.team !== 'enemy' && f.weapon === 'scythe'
                  ? 0.34
                  : 0.36;
          f.stateTimer = f.stateDuration;
          f.attackHitIds.clear();
          const lunge =
            f.team !== 'enemy' && (f.weapon === 'dual_swords' || f.weapon === 'scythe')
              ? 265
              : f.team !== 'enemy' && (f.weapon === 'red_katana' || f.weapon === 'fire_sword')
                ? 245
                : 195;
          f.vx = f.facingX * lunge;
          f.vy = f.facingY * lunge;
          if (f.team !== 'enemy') {
            this.audio.playWeaponSwing(f.weapon, true);
            if (f.weapon === 'red_katana') {
              this.spawnParticles(f.x + f.facingX * 28, f.y + f.facingY * 28, 7, '#EF4444', 'spark', 220);
            } else if (f.weapon === 'scythe') {
              this.spawnParticles(f.x + f.facingX * 34, f.y + f.facingY * 34, 8, '#A855F7', 'spark', 230);
            } else if (f.weapon === 'fire_sword') {
              this.spawnParticles(f.x + f.facingX * 32, f.y + f.facingY * 32, 10, '#F97316', 'spark', 240);
            } else if (f.weapon === 'dual_swords') {
              this.spawnParticles(f.x + f.facingX * 28, f.y + f.facingY * 28, 8, '#10B981', 'spark', 250);
              this.spawnParticles(f.x + f.facingX * 28, f.y + f.facingY * 28, 5, '#FACC15', 'spark', 210);
            } else if (f.weapon === 'hammer') {
              this.spawnParticles(f.x + f.facingX * 36, f.y + f.facingY * 36, 6, '#D6C7B2', 'dust', 140);
            }
          } else {
            this.audio.playWhoosh(true);
          }
        } else if (input.light) {
          f.state = 'light';
          f.stateDuration =
            f.team !== 'enemy' && f.weapon === 'dual_swords'
              ? 0.145
              : f.team !== 'enemy' && f.weapon === 'nunchucks'
                ? 0.16
                : f.team !== 'enemy' && (f.weapon === 'red_katana' || f.weapon === 'scythe')
                  ? 0.18
                  : 0.2;
          f.stateTimer = f.stateDuration;
          f.comboStep = (f.comboStep + 1) % 3;
          f.attackHitIds.clear();
          const lightLunge =
            f.team !== 'enemy' && (f.weapon === 'dual_swords' || f.weapon === 'scythe')
              ? 170
              : f.team !== 'enemy' && (f.weapon === 'red_katana' || f.weapon === 'fire_sword')
                ? 155
                : 120;
          f.vx = f.facingX * lightLunge;
          f.vy = f.facingY * lightLunge;
          if (f.team !== 'enemy') {
            this.audio.playWeaponSwing(f.weapon, false);
            if (f.weapon === 'red_katana') {
              this.spawnParticles(f.x + f.facingX * 24, f.y + f.facingY * 24, 4, '#EF4444', 'spark', 180);
            } else if (f.weapon === 'scythe') {
              this.spawnParticles(f.x + f.facingX * 28, f.y + f.facingY * 28, 5, '#A855F7', 'spark', 190);
            } else if (f.weapon === 'fire_sword') {
              this.spawnParticles(f.x + f.facingX * 26, f.y + f.facingY * 26, 6, '#F97316', 'spark', 200);
            } else if (f.weapon === 'dual_swords') {
              this.spawnParticles(f.x + f.facingX * 24, f.y + f.facingY * 24, 5, '#FACC15', 'spark', 220);
            }
          } else {
            this.audio.playWhoosh(false);
          }
        } else if (input.block && Math.hypot(input.dx, input.dy) > 0.25 && f.dashCooldown <= 0) {
          // Crisp directional dodge-dash!
          f.state = 'dash';
          f.stateDuration = 0.17;
          f.stateTimer = 0.17;
          f.dashCooldown = 0.72;
          f.invulnTimer = 0.2;
          f.vx = input.dx * baseSpeed * 2.55;
          f.vy = input.dy * baseSpeed * 2.55;
          this.audio.playDash();
          const dashColor =
            f.team === 'enemy'
              ? '#E5DFD3'
              : f.weapon === 'red_katana'
                ? '#EF4444'
                : f.weapon === 'scythe'
                  ? '#A855F7'
                  : f.weapon === 'fire_sword'
                    ? '#F97316'
                    : f.weapon === 'dual_swords'
                      ? '#10B981'
                      : '#E5DFD3';
          this.spawnParticles(
            f.x,
            f.y + 8,
            6,
            dashColor,
            dashColor === '#E5DFD3' ? 'dust' : 'spark',
            dashColor === '#E5DFD3' ? 90 : 185
          );
        } else if (input.block) {
          f.state = 'block';
          f.vx *= 0.75;
          f.vy *= 0.75;
        } else if (Math.hypot(input.dx, input.dy) > 0.08) {
          f.state = 'walk';
          f.vx = input.dx * baseSpeed;
          f.vy = input.dy * baseSpeed;
          f.facingX = input.dx;
          f.facingY = input.dy;
          f.angle = Math.atan2(input.dy, input.dx);
          f.walkCycle += dt;
        } else {
          f.state = 'idle';
          f.vx *= 0.75;
          f.vy *= 0.75;
        }
      } else {
        // Friction while attacking / dashed / knocked back
        f.vx *= Math.exp(-8 * dt);
        f.vy *= Math.exp(-8 * dt);
      }

      // Integrate position & clamp neatly inside the street arena
      f.x = Math.max(ARENA_LEFT + f.radius, Math.min(ARENA_RIGHT - f.radius, f.x + f.vx * dt));
      f.y = Math.max(ARENA_TOP + f.radius, Math.min(ARENA_BOTTOM - f.radius, f.y + f.vy * dt));
    }

    // Soft circle separation so fighters never overlap inside one another
    for (let i = 0; i < this.fighters.length; i++) {
      for (let j = i + 1; j < this.fighters.length; j++) {
        const a = this.fighters[i];
        const b = this.fighters[j];
        if (a.state === 'ko' || b.state === 'ko') continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius - 4;
        if (dist > 0.01 && dist < minDist) {
          const overlap = (minDist - dist) * 0.5;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x = Math.max(ARENA_LEFT + a.radius, Math.min(ARENA_RIGHT - a.radius, a.x - nx * overlap));
          a.y = Math.max(ARENA_TOP + a.radius, Math.min(ARENA_BOTTOM - a.radius, a.y - ny * overlap));
          b.x = Math.max(ARENA_LEFT + b.radius, Math.min(ARENA_RIGHT - b.radius, b.x + nx * overlap));
          b.y = Math.max(ARENA_TOP + b.radius, Math.min(ARENA_BOTTOM - b.radius, b.y + ny * overlap));
        }
      }
    }

    // Pickup collection
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      for (const f of this.fighters) {
        if (f.team === 'enemy' || f.state === 'ko') continue;
        if (Math.hypot(f.x - pk.x, f.y - pk.y) < f.radius + 22) {
          const pack = TRANSLATIONS[this.config.language];
          if (pk.kind === 'heal') {
            f.hp = Math.min(f.maxHp, f.hp + Math.round(f.maxHp * 0.35));
            this.spawnCallout(pack.healPickup, pk.x, pk.y, '#FFF7E6', '#10B981', false);
          } else {
            f.superMeter = Math.min(100, f.superMeter + 55);
            this.spawnCallout(pack.ragePickup, pk.x, pk.y, '#141118', '#FACC15', false);
          }
          this.audio.playPickup();
          this.pickups.splice(i, 1);
          break;
        }
      }
    }

    // Check round / wave end conditions
    this.checkWinConditions();

    // Throttled HUD snapshot push (~20Hz) to keep React ultra-fast
    this.hudEmitCooldown -= dt;
    if (this.hudEmitCooldown <= 0) {
      this.hudEmitCooldown = 0.05;
      this.emitHud();
    }
  }

  private resolveAttackHits(attacker: FighterEntity, spec: typeof FIGHTER_SPECS['fahd']) {
    const pack = TRANSLATIONS[this.config.language];
    const isSpecial = attacker.state === 'special';
    const isHeavy = attacker.state === 'heavy';
    const range = isSpecial
      ? spec.specialRadius
      : isHeavy
        ? spec.heavyRange
        : spec.lightRange;
    const damage = isSpecial
      ? spec.specialDmg
      : isHeavy
        ? spec.heavyDmg
        : spec.lightDmg;

    const hitCenterX = isSpecial ? attacker.x : attacker.x + attacker.facingX * (range * 0.56);
    const hitCenterY = isSpecial ? attacker.y : attacker.y + attacker.facingY * (range * 0.56);
    const hitRadius = isSpecial ? range : range * 0.62;

    // 1. Check destructible street crates
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      if (attacker.attackHitIds.has(c.id)) continue;
      if (Math.hypot(c.x - hitCenterX, c.y - hitCenterY) < hitRadius + c.radius) {
        attacker.attackHitIds.add(c.id);
        c.hp -= isHeavy || isSpecial ? 2 : 1;
        c.hitFlash = 0.14;
        this.spawnParticles(c.x, c.y, 7, '#C98245', 'splinter', 190);
        this.audio.playCrateBreak();
        this.shakeMag = Math.max(this.shakeMag, 6);
        if (c.hp <= 0) {
          this.spawnCallout(pickRandom(pack.impacts.smash), c.x, c.y, '#FFF7E6', '#F97316', false);
          if (c.drop !== 'none') {
            this.pickups.push({
              id: `pk-${this.nextId++}`,
              kind: c.drop,
              x: c.x,
              y: c.y,
              bobPhase: Math.random() * 6,
              life: 16,
            });
          }
          this.crates.splice(i, 1);
        }
      }
    }

    // 2. Check rival fighters
    for (const target of this.fighters) {
      if (target.id === attacker.id || target.state === 'ko' || target.invulnTimer > 0) continue;
      if (attacker.team === target.team) continue;
      if (this.config.mode === 'waves' && attacker.team !== 'enemy' && target.team !== 'enemy') continue;
      if (attacker.attackHitIds.has(target.id)) continue;

      const dist = Math.hypot(target.x - hitCenterX, target.y - hitCenterY);
      if (dist <= hitRadius + target.radius) {
        attacker.attackHitIds.add(target.id);

        const pushX = target.x - attacker.x;
        const pushY = target.y - attacker.y;
        const pd = Math.hypot(pushX, pushY) || 1;
        const nx = pushX / pd;
        const ny = pushY / pd;

        const isBlocked = target.state === 'block' && !isSpecial;
        if (isBlocked) {
          const isHumanPlayer = !target.isCpu && target.team !== 'enemy';
          const hitX = (attacker.x + target.x) * 0.5;
          const hitY = (attacker.y + target.y) * 0.5;
          target.vx = nx * 165;
          target.vy = ny * 165;
          target.superMeter = Math.min(100, target.superMeter + 6);
          this.audio.playBlock();

          if (isHumanPlayer) {
            target.hp = Math.min(target.maxHp, target.hp + 10);
            this.spawnParticles(hitX, hitY, 5, '#38BDF8', 'spark', 150);
            this.spawnParticles(target.x, target.y, 4, '#10B981', 'spark', 140);
            this.spawnCallout('+10', target.x, target.y, '#FFF7E6', '#10B981', false);
          } else {
            const chip = Math.max(2, Math.round(damage * 0.22));
            target.hp = Math.max(1, target.hp - chip);
            this.spawnParticles(hitX, hitY, 5, '#38BDF8', 'spark', 150);
            this.spawnCallout(pickRandom(pack.impacts.block), target.x, target.y, '#FFF7E6', '#38BDF8', false);
          }
          continue;
        }

        // Clean hit landed!
        const finalDmg = Math.round(damage * (attacker.enemyKind === 'thug' ? 0.62 : attacker.enemyKind === 'boss' ? 0.9 : 1));
        target.hp = Math.max(0, target.hp - finalDmg);
        target.hurtFlash = 0.16;
        target.state = 'hurt';
        target.stateDuration = isSpecial ? 0.34 : isHeavy ? 0.26 : 0.16;
        target.stateTimer = target.stateDuration;
        target.vx = nx * (isSpecial ? 420 : isHeavy ? 320 : 185);
        target.vy = ny * (isSpecial ? 420 : isHeavy ? 320 : 185);

        // Attacker reward: combo & super meter
        attacker.comboCount += 1;
        attacker.comboDecayTimer = 2.4;
        if (attacker.comboCount > attacker.maxCombo) attacker.maxCombo = attacker.comboCount;
        if (attacker.team !== 'enemy' && attacker.comboCount > this.sessionBestCombo) {
          this.sessionBestCombo = attacker.comboCount;
        }
        const gain = (isHeavy ? 18 : 11) * spec.superGainMult;
        attacker.superMeter = Math.min(100, attacker.superMeter + (isSpecial ? 0 : gain));
        target.superMeter = Math.min(100, target.superMeter + 9);
        if (attacker.team !== 'enemy') {
          attacker.score += finalDmg * 10 + attacker.comboCount * 15;
          this.totalScore += finalDmg * 10 + attacker.comboCount * 15;
        }

        // Juice: hit-stop, screen shake, sparks, weapon shockwave, comic callout!
        const isLegendHit =
          attacker.team !== 'enemy' &&
          (attacker.weapon === 'red_katana' ||
            attacker.weapon === 'scythe' ||
            attacker.weapon === 'fire_sword' ||
            attacker.weapon === 'dual_swords');
        const hitColor =
          attacker.weapon === 'scythe'
            ? '#A855F7'
            : attacker.weapon === 'fire_sword'
              ? '#F97316'
              : attacker.weapon === 'dual_swords'
                ? '#10B981'
                : attacker.weapon === 'red_katana'
                  ? '#EF4444'
                  : isSpecial
                    ? '#FACC15'
                    : '#FFF7E6';
        const isHammerHeavy = attacker.team !== 'enemy' && attacker.weapon === 'hammer' && (isHeavy || isSpecial);
        this.hitStopTimer = isSpecial ? 0.08 : isHeavy ? 0.06 : 0.036;
        this.shakeMag = Math.max(this.shakeMag, isSpecial ? 14 : isHeavy || isLegendHit ? 10 : 4.5);
        this.audio.playHit(isHeavy || isSpecial);
        const hitX = (attacker.x + target.x) * 0.5;
        const hitY = (attacker.y + target.y) * 0.5;
        this.spawnParticles(
          hitX,
          hitY,
          isLegendHit ? 12 : isHeavy || isSpecial ? 10 : 6,
          isLegendHit ? hitColor : isSpecial ? '#FACC15' : '#FFF7E6',
          'spark',
          isSpecial || isLegendHit ? 285 : 210
        );
        if (isHammerHeavy) {
          this.shockwaves.push({
            x: target.x,
            y: target.y + 8,
            radius: 14,
            maxRadius: 96,
            color: '#FB923C',
            age: 0,
            life: 0.34,
          });
          this.spawnParticles(target.x, target.y + 8, 6, '#D6C7B2', 'dust', 150);
        } else if (isLegendHit && isHeavy) {
          this.shockwaves.push({
            x: target.x,
            y: target.y,
            radius: 16,
            maxRadius: attacker.weapon === 'fire_sword' ? 116 : 94,
            color: hitColor,
            age: 0,
            life: 0.3,
          });
        }

        if (target.hp <= 0) {
          target.state = 'ko';
          attacker.kos += 1;
          if (attacker.team !== 'enemy') {
            this.totalScore += target.enemyKind === 'boss' ? 800 : 250;
          }
          this.audio.playKo();
          this.flashColor = '#FFF7E6';
          this.flashAlpha = 0.42;
          this.shakeMag = 16;
          this.spawnCallout(pickRandom(pack.impacts.ko), target.x, target.y, '#FFF7E6', '#DC2626', true);
        } else {
          const words = isSpecial ? pack.impacts.special : isHeavy ? pack.impacts.heavy : pack.impacts.light;
          const accent = isSpecial ? '#F59E0B' : isHeavy ? '#DC2626' : '#FACC15';
          this.spawnCallout(pickRandom(words), target.x, target.y, '#FFF7E6', accent, isHeavy || isSpecial);
        }
      }
    }
  }

  private resolveTimeUp() {
    const p1 = this.fighters.find((f) => f.team === 'p1');
    const p2 = this.fighters.find((f) => f.team === 'p2');
    if (!p1 || !p2) return;
    if (p1.hp > p2.hp) this.finishDuelRound('p1');
    else if (p2.hp > p1.hp) this.finishDuelRound('p2');
    else this.finishDuelRound('draw');
  }

  private checkWinConditions() {
    if (this.config.mode === 'duel') {
      const p1 = this.fighters.find((f) => f.team === 'p1');
      const p2 = this.fighters.find((f) => f.team === 'p2');
      if (!p1 || !p2) return;
      if (p1.state === 'ko' && p2.state === 'ko') {
        this.finishDuelRound('draw');
      } else if (p2.state === 'ko') {
        this.finishDuelRound('p1');
      } else if (p1.state === 'ko') {
        this.finishDuelRound('p2');
      }
    } else {
      if (this.stagePhase === 'fighting') {
        const playersAlive = this.fighters.some((f) => f.team !== 'enemy' && f.state !== 'ko');
        const enemiesAlive = this.fighters.some((f) => f.team === 'enemy' && f.state !== 'ko');
        if (!playersAlive) {
          this.winner = 'enemies';
          this.state = 'GAME_OVER';
          this.callbacks.onStreakLoss?.();
          this.callbacks.onMatchFinished({
            bestScore: this.totalScore,
            bestCombo: this.sessionBestCombo,
            bestWave: this.wave,
            won: false,
          });
          this.emitHud();
        } else if (!enemiesAlive) {
          this.stagePhase = 'advance';
          this.audio.playBell();
          this.audio.playGoCue();
          this.callbacks.onStreakWin?.();
          if (!this.bannerText || this.bannerTimer < 2.2) {
            this.showBanner(TRANSLATIONS[this.config.language].waveCleared, 1.5);
          }
          this.callbacks.onMatchFinished({
            bestScore: this.totalScore,
            bestCombo: this.sessionBestCombo,
            bestWave: this.wave,
            won: false,
          });
          this.emitHud();
        }
      } else if (this.stagePhase === 'advance') {
        // Trigger smooth street scroll as soon as any living player walks to the right end of the street
        const reachedEnd = this.fighters.some(
          (f) => f.team !== 'enemy' && f.state !== 'ko' && f.x >= ARENA_RIGHT - f.radius - 34
        );
        if (reachedEnd) {
          this.beginStreetScroll();
        }
      }
    }
  }

  private beginStreetScroll() {
    this.stagePhase = 'scrolling';
    this.scrollProgress = 0;
    this.scrollOffset = 0;
    this.scrollStartXs.clear();

    let healedAny = false;
    for (const f of this.fighters) {
      if (f.team === 'enemy' || f.state === 'ko') continue;
      this.scrollStartXs.set(f.id, f.x);

      // Heal 100% independently for each player who crosses through the exact center of the exit arrow
      const passedArrowCenter = Math.abs(f.y - EXIT_CENTER_Y) <= EXIT_CENTER_HALF_H;
      if (passedArrowCenter && f.hp < f.maxHp) {
        f.hp = f.maxHp;
        healedAny = true;
        this.spawnParticles(f.x, f.y, 12, '#10B981', 'spark', 200);
        this.spawnParticles(f.x, f.y, 6, '#FFF7E6', 'spark', 150);
        this.spawnCallout('+100%', Math.max(ARENA_LEFT + 80, f.x - 42), f.y - 12, '#FFF7E6', '#10B981', true);
      }

      f.vx = 0;
      f.vy = 0;
      f.state = 'walk';
      f.stateTimer = 0;
      f.attackHitIds.clear();
      f.facingX = 1;
      f.facingY = 0;
      f.angle = 0;
    }

    this.nextCrates = this.buildCrates(3);
    if (this.bannerTimer < 1.8) {
      this.bannerText = null;
      this.bannerTimer = 0;
    }
    if (healedAny) {
      this.flashColor = '#10B981';
      this.flashAlpha = 0.22;
      this.audio.playPickup();
    }
    this.audio.playScrollWhoosh();
    this.emitHud();
  }

  private completeStreetScroll() {
    this.wave += 1;
    this.stagePhase = 'fighting';
    this.scrollOffset = 0;
    this.scrollProgress = 0;
    this.scrollStartXs.clear();

    this.particles = [];
    this.callouts = [];
    this.shockwaves = [];
    this.pickups = [];

    // Keep surviving players anchored at the left entrance of the new street block
    const survivingPlayers = this.fighters.filter((f) => f.team !== 'enemy' && f.state !== 'ko');
    for (const p of survivingPlayers) {
      p.x = p.team === 'p1' ? 235 : 175;
      p.y = Math.max(ARENA_TOP + p.radius + 10, Math.min(ARENA_BOTTOM - p.radius - 10, p.y));
      p.state = 'idle';
      p.stateTimer = 0;
      p.vx = 0;
      p.vy = 0;
      p.invulnTimer = 0.6;
      p.facingX = 1;
      p.facingY = 0;
      p.angle = 0;
    }

    // Revive fallen co-op ally at the start of a new street block with partial HP
    if (this.config.playerMode === '2p') {
      const hasP1 = survivingPlayers.some((p) => p.team === 'p1');
      const hasP2 = survivingPlayers.some((p) => p.team === 'p2');
      if (!hasP1) {
        const p1 = this.createPlayerFighter('p1', this.config.p1Archetype, 235, 380, false, false);
        p1.hp = Math.round(p1.maxHp * 0.6);
        survivingPlayers.push(p1);
      }
      if (!hasP2) {
        const p2 = this.createPlayerFighter('p2', this.config.p2Archetype, 175, 470, false, true);
        p2.hp = Math.round(p2.maxHp * 0.6);
        survivingPlayers.push(p2);
      }
    }

    this.fighters = survivingPlayers;
    this.crates = this.nextCrates.length > 0 ? this.nextCrates : this.buildCrates(3);
    this.nextCrates = [];

    this.spawnWaveEnemies(this.wave);
    this.audio.playBell();
    const pack = TRANSLATIONS[this.config.language];
    const isBoss = this.wave % 3 === 0;
    this.showBanner(isBoss ? `${pack.wave} ${this.wave} · ${pack.bossAlert}` : `${pack.wave} ${this.wave}`, isBoss ? 1.8 : 1.35);
    this.emitHud();
  }

  private finishDuelRound(roundWinner: 'p1' | 'p2' | 'draw') {
    const pack = TRANSLATIONS[this.config.language];
    if (roundWinner === 'p1') this.p1Wins += 1;
    else if (roundWinner === 'p2') this.p2Wins += 1;

    if (this.p1Wins >= BEST_OF_WINS || this.p2Wins >= BEST_OF_WINS) {
      this.winner = this.p1Wins >= BEST_OF_WINS ? 'p1' : 'p2';
      this.state = 'GAME_OVER';
      if (this.config.playerMode === 'cpu') {
        if (this.winner === 'p1') this.callbacks.onStreakWin?.();
        else this.callbacks.onStreakLoss?.();
      }
      this.callbacks.onMatchFinished({
        bestScore: this.totalScore,
        bestCombo: this.sessionBestCombo,
        bestWave: this.wave,
        won: this.winner === 'p1',
      });
    } else {
      this.state = 'ROUND_SUMMARY';
      this.summaryTimer = 2.1;
      const msg = roundWinner === 'p1' ? pack.p1Wins : roundWinner === 'p2' ? pack.p2Wins : pack.draw;
      this.showBanner(msg, 2.0);
    }
    this.emitHud();
  }

  private updateEffects(dt: number) {
    this.shakeMag *= Math.exp(-12 * dt);
    if (this.shakeMag < 0.25) this.shakeMag = 0;
    this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);

    for (const c of this.crates) {
      c.hitFlash = Math.max(0, c.hitFlash - dt);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-5 * dt);
      p.vy *= Math.exp(-5 * dt);
      p.angle += p.spin * dt;
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      if (c.age >= c.life) {
        this.callouts.splice(i, 1);
        continue;
      }
      c.y += c.vy * dt;
      c.vy *= Math.exp(-3.5 * dt);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      if (sw.age >= sw.life) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const p = sw.age / sw.life;
      sw.radius = sw.maxRadius * (1 - Math.pow(1 - p, 2.5));
    }
  }

  private emitHud() {
    const p1 = this.fighters.find((f) => f.team === 'p1');
    const p2 = this.fighters.find((f) => f.team === 'p2');
    const enemies = this.fighters.filter((f) => f.team === 'enemy' && f.state !== 'ko');
    const snapshot: HudSnapshot = {
      gameState: this.state,
      mode: this.config.mode,
      playerMode: this.config.playerMode,
      round: this.round,
      wave: this.wave,
      stagePhase: this.stagePhase,
      timer: Math.ceil(this.timer),
      bannerText: this.bannerText,
      winner: this.winner,
      bestCombo: this.sessionBestCombo,
      score: this.totalScore,
      p1: {
        archetype: p1 ? p1.archetype : this.config.p1Archetype,
        hp: p1 ? Math.max(0, Math.round(p1.hp)) : 0,
        maxHp: p1 ? p1.maxHp : FIGHTER_SPECS[this.config.p1Archetype].maxHp,
        superMeter: p1 ? Math.round(p1.superMeter) : 0,
        comboCount: p1 ? p1.comboCount : 0,
        score: p1 ? p1.score : 0,
        roundsWon: this.p1Wins,
        isCpu: false,
        alive: p1 ? p1.state !== 'ko' : true,
      },
      p2: p2
        ? {
            archetype: p2.archetype,
            hp: Math.max(0, Math.round(p2.hp)),
            maxHp: p2.maxHp,
            superMeter: Math.round(p2.superMeter),
            comboCount: p2.comboCount,
            score: p2.score,
            roundsWon: this.p2Wins,
            isCpu: p2.isCpu,
            alive: p2.state !== 'ko',
          }
        : null,
      enemiesRemaining: enemies.length,
      bossActive: enemies.some((e) => e.enemyKind === 'boss'),
      muted: this.audio.isMuted(),
    };
    this.callbacks.onHudUpdate(snapshot);
  }

  public dispose() {
    cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.audio.dispose();
  }
}
