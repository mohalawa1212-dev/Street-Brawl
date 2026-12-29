import type { Language, TranslationPack } from './i18n';
import type {
  ComicCallout,
  CrateEntity,
  FighterEntity,
  Particle,
  PickupEntity,
  Shockwave,
} from './types';

export const WORLD_W = 1200;
export const WORLD_H = 680;
export const ARENA_LEFT = 72;
export const ARENA_RIGHT = WORLD_W - 72;
export const ARENA_TOP = 152;
export const ARENA_BOTTOM = WORLD_H - 72;
export const EXIT_CENTER_Y = (ARENA_TOP + ARENA_BOTTOM) * 0.5;
export const EXIT_CENTER_HALF_H = 46;

const INK = '#141118';

export interface RenderState {
  time: number;
  shakeX: number;
  shakeY: number;
  fighters: FighterEntity[];
  crates: CrateEntity[];
  nextCrates?: CrateEntity[];
  pickups: PickupEntity[];
  particles: Particle[];
  callouts: ComicCallout[];
  shockwaves: Shockwave[];
  lang: Language;
  t: TranslationPack;
  flashAlpha: number;
  flashColor: string;
  districtIndex?: number;
  nextDistrictIndex?: number;
  scrollOffset?: number;
  exitOpen?: boolean;
}

interface StreetDistrictTheme {
  wall: string;
  brickStroke: string;
  windowColor: string;
  sidewalkTop: string;
  sidewalkBottom: string;
  curbTop: string;
  curbBottom: string;
  roadTop: string;
  roadMid: string;
  roadBottom: string;
  centerDash: string;
  lampInner: string;
  lampMid: string;
  shops: { x: number; w: number; col: string; stripe: string }[];
  bannerColor: string;
}

const STREET_DISTRICTS: StreetDistrictTheme[] = [
  // 0: Sunset Arcade Street
  {
    wall: '#2A2233',
    brickStroke: 'rgba(18, 12, 24, 0.55)',
    windowColor: '#FDE68A',
    sidewalkTop: '#534F5E',
    sidewalkBottom: '#4B4756',
    curbTop: '#383442',
    curbBottom: '#686375',
    roadTop: '#2B2F40',
    roadMid: '#33384C',
    roadBottom: '#262A39',
    centerDash: '#F59E0B',
    lampInner: 'rgba(253, 224, 71, 0.14)',
    lampMid: 'rgba(251, 191, 36, 0.05)',
    bannerColor: '#DC2626',
    shops: [
      { x: 40, w: 230, col: '#DC2626', stripe: '#FFF7E6' },
      { x: 310, w: 200, col: '#2563EB', stripe: '#FDE047' },
      { x: 560, w: 260, col: '#059669', stripe: '#FFF7E6' },
      { x: 870, w: 280, col: '#D97706', stripe: '#1E293B' },
    ],
  },
  // 1: Neon Harbor Alley
  {
    wall: '#1E2438',
    brickStroke: 'rgba(10, 14, 28, 0.6)',
    windowColor: '#67E8F9',
    sidewalkTop: '#434A5E',
    sidewalkBottom: '#3B4254',
    curbTop: '#2C3245',
    curbBottom: '#59637D',
    roadTop: '#21273A',
    roadMid: '#283047',
    roadBottom: '#1C2233',
    centerDash: '#38BDF8',
    lampInner: 'rgba(56, 189, 248, 0.17)',
    lampMid: 'rgba(168, 85, 247, 0.06)',
    bannerColor: '#7C3AED',
    shops: [
      { x: 35, w: 250, col: '#0284C7', stripe: '#E0F2FE' },
      { x: 330, w: 215, col: '#7C3AED', stripe: '#FDE047' },
      { x: 590, w: 230, col: '#E11D48', stripe: '#1E293B' },
      { x: 865, w: 285, col: '#0D9488', stripe: '#FFF7E6' },
    ],
  },
  // 2: Golden Market Avenue
  {
    wall: '#352024',
    brickStroke: 'rgba(28, 12, 14, 0.55)',
    windowColor: '#FED7AA',
    sidewalkTop: '#5E4D49',
    sidewalkBottom: '#534441',
    curbTop: '#3E322F',
    curbBottom: '#7A6762',
    roadTop: '#312A35',
    roadMid: '#3C3340',
    roadBottom: '#29232D',
    centerDash: '#FACC15',
    lampInner: 'rgba(251, 146, 60, 0.17)',
    lampMid: 'rgba(250, 204, 21, 0.06)',
    bannerColor: '#D97706',
    shops: [
      { x: 45, w: 220, col: '#B91C1C', stripe: '#FDE68A' },
      { x: 300, w: 245, col: '#EA580C', stripe: '#FFF7E6' },
      { x: 590, w: 240, col: '#CA8A04', stripe: '#1F2937' },
      { x: 875, w: 270, col: '#15803D', stripe: '#FEF08A' },
    ],
  },
  // 3: Midnight Industrial Dock
  {
    wall: '#1F272E',
    brickStroke: 'rgba(10, 14, 18, 0.62)',
    windowColor: '#BEF264',
    sidewalkTop: '#485057',
    sidewalkBottom: '#3F474E',
    curbTop: '#2E353B',
    curbBottom: '#636D75',
    roadTop: '#22282E',
    roadMid: '#2B323A',
    roadBottom: '#1C2227',
    centerDash: '#FB923C',
    lampInner: 'rgba(163, 230, 53, 0.12)',
    lampMid: 'rgba(56, 189, 248, 0.05)',
    bannerColor: '#F97316',
    shops: [
      { x: 38, w: 245, col: '#334155', stripe: '#FACC15' },
      { x: 322, w: 220, col: '#B45309', stripe: '#18181B' },
      { x: 582, w: 255, col: '#991B1B', stripe: '#FFF7E6' },
      { x: 880, w: 270, col: '#0369A1', stripe: '#FDE047' },
    ],
  },
];

export const DISTRICT_COUNT = STREET_DISTRICTS.length;

export class ComicStreetRenderer {
  private bgCanvases: HTMLCanvasElement[] = [];
  private halftonePattern: CanvasPattern | null = null;

  constructor() {
    // Build reusable halftone pattern once
    const patCanvas = document.createElement('canvas');
    patCanvas.width = 12;
    patCanvas.height = 12;
    const pctx = patCanvas.getContext('2d')!;
    pctx.fillStyle = 'rgba(20, 17, 24, 0.22)';
    pctx.beginPath();
    pctx.arc(3, 3, 1.7, 0, Math.PI * 2);
    pctx.arc(9, 9, 1.7, 0, Math.PI * 2);
    pctx.fill();
    this.halftonePattern = pctx.createPattern(patCanvas, 'repeat');

    for (let i = 0; i < STREET_DISTRICTS.length; i++) {
      const c = document.createElement('canvas');
      c.width = WORLD_W;
      c.height = WORLD_H;
      this.bakeStreetBackground(c, STREET_DISTRICTS[i], i);
      this.bgCanvases.push(c);
    }
  }

  private bakeStreetBackground(target: HTMLCanvasElement, theme: StreetDistrictTheme, seed: number) {
    const ctx = target.getContext('2d')!;

    // --- Outer City Backdrop (brick facade along top wall) ---
    ctx.fillStyle = theme.wall;
    ctx.fillRect(0, 0, WORLD_W, ARENA_TOP - 32);

    // Painted brick courses
    ctx.strokeStyle = theme.brickStroke;
    ctx.lineWidth = 2;
    for (let y = 10; y < ARENA_TOP - 32; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
      ctx.stroke();
      const offset = (Math.floor(y / 22) % 2) * 28;
      for (let x = offset; x < WORLD_W; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 22);
        ctx.stroke();
      }
    }

    // Comic storefronts & striped awnings along the top street edge
    for (const s of theme.shops) {
      // Glowing arcade window behind awning
      ctx.fillStyle = theme.windowColor;
      ctx.fillRect(s.x + 18, 22, s.w - 36, 56);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(s.x + 18, 22, s.w - 36, 56);
      // Window slash reflections
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(s.x + 34, 24);
      ctx.lineTo(s.x + 56, 24);
      ctx.lineTo(s.x + 36, 76);
      ctx.lineTo(s.x + 22, 76);
      ctx.closePath();
      ctx.fill();

      // Hanging street sign above awning on alternate shops
      if ((s.x + seed * 37) % 2 === 0) {
        ctx.fillStyle = theme.bannerColor;
        ctx.fillRect(s.x + s.w * 0.5 - 24, 12, 48, 16);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(s.x + s.w * 0.5 - 24, 12, 48, 16);
        ctx.fillStyle = '#FFF7E6';
        ctx.fillRect(s.x + s.w * 0.5 - 16, 17, 32, 6);
      }

      // Striped comic awning
      const awY = 66;
      const awH = 34;
      const stripes = 7;
      const sw = s.w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? s.col : s.stripe;
        ctx.fillRect(s.x + i * sw, awY, sw + 0.5, awH);
        // Scalloped bottom flap
        ctx.beginPath();
        ctx.arc(s.x + i * sw + sw / 2, awY + awH, sw / 2, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(s.x, awY, s.w, awH);
    }

    // --- Upper Raised Sidewalk ---
    ctx.fillStyle = theme.sidewalkTop;
    ctx.fillRect(0, ARENA_TOP - 46, WORLD_W, 46);
    // Concrete slab joints
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= WORLD_W; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, ARENA_TOP - 46);
      ctx.lineTo(x - 16, ARENA_TOP);
      ctx.stroke();
    }
    // Curb lip with bold ink edge
    ctx.fillStyle = theme.curbTop;
    ctx.fillRect(0, ARENA_TOP - 10, WORLD_W, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, ARENA_TOP - 46);
    ctx.lineTo(WORLD_W, ARENA_TOP - 46);
    ctx.moveTo(0, ARENA_TOP);
    ctx.lineTo(WORLD_W, ARENA_TOP);
    ctx.stroke();

    // --- Lower Sidewalk ---
    ctx.fillStyle = theme.sidewalkBottom;
    ctx.fillRect(0, ARENA_BOTTOM, WORLD_W, WORLD_H - ARENA_BOTTOM);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= WORLD_W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, ARENA_BOTTOM);
      ctx.lineTo(x + 14, WORLD_H);
      ctx.stroke();
    }
    ctx.fillStyle = theme.curbBottom;
    ctx.fillRect(0, ARENA_BOTTOM, WORLD_W, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, ARENA_BOTTOM);
    ctx.lineTo(WORLD_W, ARENA_BOTTOM);
    ctx.stroke();

    // --- Main Asphalt Road Arena ---
    const roadGrad = ctx.createLinearGradient(0, ARENA_TOP, 0, ARENA_BOTTOM);
    roadGrad.addColorStop(0, theme.roadTop);
    roadGrad.addColorStop(0.5, theme.roadMid);
    roadGrad.addColorStop(1, theme.roadBottom);
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, ARENA_TOP + 2, WORLD_W, ARENA_BOTTOM - ARENA_TOP - 2);

    // Subtle asphalt speckle grain
    for (let i = 0; i < 950; i++) {
      const rx = (i * 197 + seed * 89) % WORLD_W;
      const ry = ARENA_TOP + 8 + ((i * 131 + seed * 53) % (ARENA_BOTTOM - ARENA_TOP - 16));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(10,12,18,0.16)';
      ctx.fillRect(rx, ry, 3, 2);
    }

    // Halftone shadow cast from top curb onto asphalt
    if (this.halftonePattern) {
      ctx.fillStyle = this.halftonePattern;
      ctx.fillRect(0, ARENA_TOP + 2, WORLD_W, 56);
    }

    // Center double-dashed road markings spanning right up to crosswalks so blocks stitch cleanly
    const midY = (ARENA_TOP + ARENA_BOTTOM) * 0.5;
    ctx.fillStyle = theme.centerDash;
    for (let x = 86; x < WORLD_W - 86; x += 96) {
      ctx.fillRect(x, midY - 7, 56, 14);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, midY - 7, 56, 14);
    }

    // Bold comic crosswalk stripes on left & right arena boundaries
    for (const cx of [14, WORLD_W - 64]) {
      for (let y = ARENA_TOP + 22; y < ARENA_BOTTOM - 22; y += 54) {
        ctx.fillStyle = '#F1EADF';
        ctx.fillRect(cx, y, 50, 28);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(cx, y, 50, 28);
      }
    }

    // Street manhole cover with radial ink detail
    ctx.save();
    const mhX = seed % 2 === 0 ? WORLD_W * 0.5 : WORLD_W * 0.34;
    const mhY = seed % 2 === 0 ? midY + 86 : midY - 94;
    ctx.translate(mhX, mhY);
    ctx.scale(1, 0.72);
    ctx.fillStyle = '#242733';
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = '#4B5066';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
      ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
      ctx.stroke();
    }
    ctx.restore();

    // Stylized asphalt cracks (varied subtly per district)
    const crackShift = seed * 42;
    const cracks: [number, number][][] = [
      [
        [340 + (crackShift % 120), 260],
        [372 + (crackShift % 120), 276],
        [388 + (crackShift % 120), 305],
        [418 + (crackShift % 120), 318],
      ],
      [
        [820 - (crackShift % 140), 490],
        [846 - (crackShift % 140), 472],
        [876 - (crackShift % 140), 480],
        [910 - (crackShift % 140), 456],
      ],
      [
        [610, 225 + (seed % 2) * 220],
        [635, 240 + (seed % 2) * 220],
        [626, 268 + (seed % 2) * 220],
      ],
    ];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    for (const c of cracks) {
      ctx.beginPath();
      c.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    // Center fighting ring emblem (faint chalk circle)
    ctx.save();
    ctx.translate(WORLD_W * 0.5, midY);
    ctx.scale(1.25, 0.78);
    ctx.strokeStyle = 'rgba(255, 247, 230, 0.14)';
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Left corner traffic cones marking the street entrance
    const leftCones: [number, number][] = [
      [ARENA_LEFT + 6, ARENA_TOP + 12],
      [ARENA_LEFT + 6, ARENA_BOTTOM - 12],
    ];
    for (const [x, y] of leftCones) {
      this.drawCone(ctx, x, y);
    }

    // District streetlamp pools
    for (const lx of [280, WORLD_W - 280]) {
      const glow = ctx.createRadialGradient(lx, ARENA_TOP + 140, 10, lx, ARENA_TOP + 140, 260);
      glow.addColorStop(0, theme.lampInner);
      glow.addColorStop(0.55, theme.lampMid);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ARENA_TOP + 140, 260, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCone(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.fillStyle = 'rgba(20,17,24,0.38)';
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 6, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(x - 13, y + 5);
    ctx.lineTo(x + 13, y + 5);
    ctx.lineTo(x + 4, y - 16);
    ctx.lineTo(x - 4, y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#FFF7E6';
    ctx.fillRect(x - 7, y - 6, 14, 5);
  }

  private drawExitBeacon(ctx: CanvasRenderingContext2D, time: number, t: TranslationPack) {
    const midY = EXIT_CENTER_Y;
    const pulse = 0.5 + 0.5 * Math.sin(time * 7);
    const bounce = Math.sin(time * 8) * 10;

    // Glowing exit strip on the right crosswalk
    ctx.save();
    const grad = ctx.createLinearGradient(ARENA_RIGHT - 120, 0, WORLD_W, 0);
    grad.addColorStop(0, 'rgba(250, 204, 21, 0)');
    grad.addColorStop(0.65, `rgba(250, 204, 21, ${0.14 + pulse * 0.14})`);
    grad.addColorStop(1, `rgba(16, 185, 129, ${0.28 + pulse * 0.22})`);
    ctx.fillStyle = grad;
    ctx.fillRect(ARENA_RIGHT - 120, ARENA_TOP + 2, WORLD_W - (ARENA_RIGHT - 120), ARENA_BOTTOM - ARENA_TOP - 4);

    // Subtle highlighted center heal corridor matching the exact arrow center check
    const centerGrad = ctx.createLinearGradient(ARENA_RIGHT - 130, 0, WORLD_W, 0);
    centerGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    centerGrad.addColorStop(0.5, `rgba(16, 185, 129, ${0.2 + pulse * 0.18})`);
    centerGrad.addColorStop(1, `rgba(52, 211, 153, ${0.4 + pulse * 0.24})`);
    ctx.fillStyle = centerGrad;
    ctx.fillRect(ARENA_RIGHT - 130, midY - EXIT_CENTER_HALF_H, WORLD_W - (ARENA_RIGHT - 130), EXIT_CENTER_HALF_H * 2);

    ctx.strokeStyle = `rgba(255, 247, 230, ${0.45 + pulse * 0.35})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(ARENA_RIGHT - 110, midY - EXIT_CENTER_HALF_H);
    ctx.lineTo(WORLD_W, midY - EXIT_CENTER_HALF_H);
    ctx.moveTo(ARENA_RIGHT - 110, midY + EXIT_CENTER_HALF_H);
    ctx.lineTo(WORLD_W, midY + EXIT_CENTER_HALF_H);
    ctx.stroke();
    ctx.setLineDash([]);

    // Repeating asphalt chevrons leading to the right edge
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const cx = ARENA_RIGHT - 135 + i * 42 + ((time * 75) % 42);
      ctx.globalAlpha = Math.max(0.15, 0.85 - Math.abs(cx - (ARENA_RIGHT - 45)) / 120);
      ctx.beginPath();
      ctx.moveTo(cx - 18, midY - EXIT_CENTER_HALF_H);
      ctx.lineTo(cx + 16, midY);
      ctx.lineTo(cx - 18, midY + EXIT_CENTER_HALF_H);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Floating bold comic GO » arrow sign
    const sx = ARENA_RIGHT - 105 + bounce;
    const sy = midY - 76;
    ctx.translate(sx, sy);

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(-66, -24);
    ctx.lineTo(18, -24);
    ctx.lineTo(18, -42);
    ctx.lineTo(74, 4);
    ctx.lineTo(18, 50);
    ctx.lineTo(18, 32);
    ctx.lineTo(-66, 32);
    ctx.closePath();
    ctx.fill();

    ctx.translate(-4, -4);
    ctx.fillStyle = pulse > 0.5 ? '#FACC15' : '#34D399';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-66, -24);
    ctx.lineTo(18, -24);
    ctx.lineTo(18, -42);
    ctx.lineTo(74, 4);
    ctx.lineTo(18, 50);
    ctx.lineTo(18, 32);
    ctx.lineTo(-66, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const isArabic = t.dir === 'rtl';
    ctx.font = `900 ${isArabic ? 28 : 30}px ${isArabic ? "'Lalezar', 'Cairo', sans-serif" : "'Bangers', 'Cairo', sans-serif"}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.fillText(t.goShort, -6, 6);
    ctx.restore();
  }

  public render(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, state: RenderState) {
    const scrollOffset = state.scrollOffset ?? 0;
    const currIdx = ((state.districtIndex ?? 0) % this.bgCanvases.length + this.bgCanvases.length) % this.bgCanvases.length;
    const nextIdx =
      ((state.nextDistrictIndex ?? currIdx + 1) % this.bgCanvases.length + this.bgCanvases.length) %
      this.bgCanvases.length;

    ctx.save();
    // Letterbox fill matching dark comic street tone
    ctx.fillStyle = '#181A24';
    ctx.fillRect(0, 0, viewW, viewH);

    // Uniform scale preserving aspect ratio so entire street arena stays crisp and visible
    const scale = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    const ox = (viewW - WORLD_W * scale) * 0.5;
    const oy = (viewH - WORLD_H * scale) * 0.5;

    ctx.translate(ox + state.shakeX * scale, oy + state.shakeY * scale);
    ctx.scale(scale, scale);

    // Clip to arena frame with bold ink border
    ctx.beginPath();
    ctx.rect(0, 0, WORLD_W, WORLD_H);
    ctx.clip();

    // 1. Pre-baked Comic Street Background(s) with seamless horizontal scrolling
    ctx.drawImage(this.bgCanvases[currIdx], -scrollOffset, 0);
    if (scrollOffset > 0.5) {
      ctx.drawImage(this.bgCanvases[nextIdx], WORLD_W - scrollOffset, 0);
    }

    // Dynamic right-side traffic cones (stay closed while fighting, open out when street is cleared!)
    if (!state.exitOpen && scrollOffset < 1) {
      this.drawCone(ctx, ARENA_RIGHT - 6, ARENA_TOP + 12);
      this.drawCone(ctx, ARENA_RIGHT - 6, ARENA_BOTTOM - 12);
    } else if (state.exitOpen && scrollOffset < 1) {
      this.drawExitBeacon(ctx, state.time, state.t);
    }

    // Subtle motion speed-lines while the camera scrolls into the next street block
    if (scrollOffset > 1 && scrollOffset < WORLD_W - 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 247, 230, 0.24)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const ly = ARENA_TOP + 34 + i * 56;
        const lx = WORLD_W - ((scrollOffset * 2.4 + i * 190) % (WORLD_W + 180));
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 110 + (i % 3) * 35, ly);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Ground Shockwave Rings (shifted with old block during scroll)
    ctx.save();
    ctx.translate(-scrollOffset, 0);
    for (const sw of state.shockwaves) {
      const p = sw.age / sw.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.9);
      ctx.translate(sw.x, sw.y);
      ctx.scale(1, 0.65);
      ctx.strokeStyle = INK;
      ctx.lineWidth = (1 - p) * 16 + 4;
      ctx.beginPath();
      ctx.arc(0, 0, sw.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = sw.color;
      ctx.lineWidth = (1 - p) * 10 + 2;
      ctx.beginPath();
      ctx.arc(0, 0, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 3. Y-Sorted Draw Queue (fighters, crates, pickups) for convincing overhead depth
    const drawables: { y: number; draw: () => void }[] = [];

    for (const crate of state.crates) {
      const cx = crate.x - scrollOffset;
      if (cx > -80 && cx < WORLD_W + 80) {
        drawables.push({
          y: crate.y,
          draw: () => this.drawCrate(ctx, { ...crate, x: cx }),
        });
      }
    }
    if (scrollOffset > 0.5 && state.nextCrates) {
      for (const crate of state.nextCrates) {
        const cx = crate.x + WORLD_W - scrollOffset;
        if (cx > -80 && cx < WORLD_W + 80) {
          drawables.push({
            y: crate.y,
            draw: () => this.drawCrate(ctx, { ...crate, x: cx }),
          });
        }
      }
    }
    for (const pk of state.pickups) {
      const px = pk.x - scrollOffset;
      if (px > -60 && px < WORLD_W + 60) {
        drawables.push({
          y: pk.y,
          draw: () => this.drawPickup(ctx, { ...pk, x: px }, state.time),
        });
      }
    }
    for (const f of state.fighters) {
      const isScrollingPlayer = scrollOffset > 0.5 && f.team !== 'enemy' && f.state !== 'ko';
      const drawX = isScrollingPlayer ? f.x : f.x - scrollOffset;
      if (drawX > -120 && drawX < WORLD_W + 120) {
        drawables.push({
          y: f.y,
          draw: () => this.drawFighter(ctx, isScrollingPlayer ? f : { ...f, x: drawX }, state.time, state.t),
        });
      }
    }
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // 4. Particles (dust clouds, sparks, wood splinters)
    ctx.save();
    ctx.translate(-scrollOffset, 0);
    for (const p of state.particles) {
      const alpha = Math.max(0, 1 - p.age / p.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.kind === 'dust') {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.65 + (p.age / p.life) * 0.65), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-p.size * 1.4, 0);
        ctx.lineTo(0, -p.size * 0.45);
        ctx.lineTo(p.size * 1.4, 0);
        ctx.lineTo(0, p.size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'splinter') {
        ctx.fillStyle = p.color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.fillRect(-p.size, -p.size * 0.35, p.size * 2, p.size * 0.7);
        ctx.strokeRect(-p.size, -p.size * 0.35, p.size * 2, p.size * 0.7);
      }
      ctx.restore();
    }

    // 5. Explosive Comic Impact Callouts (POW! / ضربة! / ¡PIÑA!)
    for (const c of state.callouts) {
      this.drawCallout(ctx, c, state.t);
    }
    ctx.restore();

    // 6. Brief screen flash on Super / KO
    if (state.flashAlpha > 0.01) {
      ctx.fillStyle = state.flashColor;
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.globalAlpha = 1;
    }

    // Crisp outer comic frame ink stroke
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, WORLD_W, WORLD_H);

    ctx.restore();
  }

  private drawCrate(ctx: CanvasRenderingContext2D, crate: CrateEntity) {
    const r = crate.radius;
    ctx.save();
    ctx.translate(crate.x, crate.y);

    // Contact shadow
    ctx.fillStyle = 'rgba(14, 12, 20, 0.45)';
    ctx.beginPath();
    ctx.ellipse(4, 12, r * 1.05, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // Box top & front bevel for subtle 2.5D top-down depth
    const topY = -r * 0.88;
    ctx.fillStyle = crate.hitFlash > 0 ? '#FFF7E6' : '#92572C';
    ctx.fillRect(-r, topY + r * 0.9, r * 2, r * 0.55);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(-r, topY + r * 0.9, r * 2, r * 0.55);

    ctx.fillStyle = crate.hitFlash > 0 ? '#FFFFFF' : '#C98245';
    ctx.fillRect(-r, topY, r * 2, r * 1.05);
    ctx.strokeRect(-r, topY, r * 2, r * 1.05);

    // Diagonal brace slats
    ctx.strokeStyle = '#6B3B19';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-r + 5, topY + 5);
    ctx.lineTo(r - 5, topY + r * 1.05 - 5);
    ctx.moveTo(r - 5, topY + 5);
    ctx.lineTo(-r + 5, topY + r * 1.05 - 5);
    ctx.stroke();

    // Small ink cracks if damaged
    if (crate.hp < crate.maxHp) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, topY + 2);
      ctx.lineTo(0, topY + r * 0.48);
      ctx.lineTo(r * 0.38, topY + r * 0.65);
      ctx.stroke();
    }

    // Drop hint icon stamp on lid
    ctx.fillStyle = crate.drop === 'heal' ? '#10B981' : crate.drop === 'rage' ? '#F59E0B' : '#FDE68A';
    ctx.font = '900 13px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (crate.drop !== 'none') {
      ctx.beginPath();
      ctx.arc(0, topY + r * 0.52, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawPickup(ctx: CanvasRenderingContext2D, pk: PickupEntity, time: number) {
    const bob = Math.sin(time * 5 + pk.bobPhase) * 4;
    ctx.save();
    ctx.translate(pk.x, pk.y);

    // Pulsing comic aura ring (clean canvas effect)
    ctx.strokeStyle = pk.kind === 'heal' ? '#34D399' : '#FBBF24';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.65 + Math.sin(time * 6) * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.translate(0, -10 + bob);
    ctx.fillStyle = pk.kind === 'heal' ? '#10B981' : '#F59E0B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFF7E6';
    if (pk.kind === 'heal') {
      // Bold medical/food cross
      ctx.fillRect(-3.5, -8, 7, 16);
      ctx.fillRect(-8, -3.5, 16, 7);
    } else {
      // Lightning bolt
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(-6, 1);
      ctx.lineTo(0, 1);
      ctx.lineTo(-2, 9);
      ctx.lineTo(6, -1);
      ctx.lineTo(0, -1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawFighter(
    ctx: CanvasRenderingContext2D,
    f: FighterEntity,
    time: number,
    t: TranslationPack
  ) {
    const isBoss = f.enemyKind === 'boss';
    const r = f.radius;
    const stride = f.state === 'walk' ? Math.sin(f.walkCycle * 11) * 7 : 0;
    const lunge =
      f.state === 'light'
        ? Math.sin((1 - f.stateTimer / f.stateDuration) * Math.PI) * 18
        : f.state === 'heavy'
          ? Math.sin((1 - f.stateTimer / f.stateDuration) * Math.PI) * 28
          : f.state === 'special'
            ? 10
            : 0;

    ctx.save();
    ctx.translate(f.x, f.y);

    // Grounded comic offset shadow
    ctx.fillStyle = 'rgba(14, 12, 20, 0.45)';
    ctx.beginPath();
    ctx.ellipse(3, 10, f.state === 'ko' ? r * 1.4 : r * 1.08, f.state === 'ko' ? r * 0.72 : r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Super-ready crackling ring under feet
    if (f.superMeter >= 100 && f.team !== 'enemy' && f.state !== 'ko') {
      ctx.save();
      ctx.strokeStyle =
        f.weapon === 'red_katana'
          ? '#EF4444'
          : f.weapon === 'scythe'
            ? '#A855F7'
            : f.weapon === 'fire_sword'
              ? '#F97316'
              : f.weapon === 'dual_swords'
                ? '#10B981'
                : '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.75 + Math.sin(time * 9) * 0.25;
      ctx.beginPath();
      ctx.ellipse(0, 6, r * 1.38, r * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Legendary ambient auras under unlockable fighters
    if (f.team !== 'enemy' && f.state !== 'ko') {
      if (f.weapon === 'red_katana') {
        ctx.save();
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.55 + Math.sin(time * 16) * 0.28;
        for (let i = 0; i < 3; i++) {
          const a = time * 4 + (i * Math.PI * 2) / 3;
          const x1 = Math.cos(a) * (r * 0.95);
          const y1 = Math.sin(a) * (r * 0.65);
          const x2 = Math.cos(a + 0.35) * (r * 1.48);
          const y2 = Math.sin(a + 0.35) * (r * 0.95);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo((x1 + x2) * 0.5 + Math.sin(time * 32 + i) * 5, (y1 + y2) * 0.5);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (f.weapon === 'scythe') {
        ctx.save();
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.5 + Math.sin(time * 10) * 0.22;
        ctx.beginPath();
        ctx.ellipse(0, 6, r * 1.45, r * 0.85, 0, time * 2.5, time * 2.5 + Math.PI * 1.2);
        ctx.stroke();
        ctx.strokeStyle = '#581C87';
        ctx.beginPath();
        ctx.ellipse(0, 6, r * 1.32, r * 0.76, 0, time * 2.5 + Math.PI, time * 2.5 + Math.PI * 2.2);
        ctx.stroke();
        ctx.restore();
      } else if (f.weapon === 'fire_sword') {
        ctx.save();
        ctx.fillStyle = '#F97316';
        ctx.globalAlpha = 0.55;
        for (let i = 0; i < 4; i++) {
          const a = time * 5 + (i * Math.PI) / 2;
          const fx = Math.cos(a) * (r * 1.22);
          const fy = 6 + Math.sin(a) * (r * 0.72);
          ctx.beginPath();
          ctx.arc(fx, fy - Math.abs(Math.sin(time * 12 + i)) * 7, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (f.weapon === 'dual_swords') {
        ctx.save();
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.ellipse(0, 6, r * 1.52, r * 0.9, 0, -time * 3.5, -time * 3.5 + Math.PI * 1.3);
        ctx.stroke();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 6, r * 1.32, r * 0.78, 0, time * 3.8, time * 3.8 + Math.PI * 1.3);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Rotate character torso toward facing angle
    ctx.save();
    if (f.state === 'ko') {
      ctx.rotate(f.angle + Math.PI * 0.5);
      ctx.scale(1.08, 0.86);
    } else {
      ctx.rotate(f.angle);
    }

    const bodyColor = f.hurtFlash > 0 ? '#FFF7E6' : f.primaryColor;
    const accentColor = f.hurtFlash > 0 ? '#FFFFFF' : f.accentColor;

    // Animated comic shoes stepping out from under torso
    ctx.fillStyle = f.secondaryColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(stride, -r * 0.46, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-stride, r * 0.46, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flowing scarves / cloaks for legendary fighters
    if (f.team !== 'enemy') {
      if (f.archetype === 'barq' || f.archetype === 'zill' || f.archetype === 'lahab') {
        const wave = Math.sin(time * 16 + f.walkCycle * 4) * 8;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, -6);
        ctx.quadraticCurveTo(-r * 1.25, -14 + wave, -r * 1.85, -4 - wave * 0.5);
        ctx.stroke();
        ctx.strokeStyle =
          f.archetype === 'zill' ? '#A855F7' : f.archetype === 'lahab' ? '#F97316' : '#EF4444';
        ctx.lineWidth = 6.5;
        ctx.stroke();
      } else if (f.archetype === 'tannin') {
        // Twin royal golden dragon tails
        for (const side of [-1, 1]) {
          const wave = Math.sin(time * 15 + f.walkCycle * 4 + side) * 7;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 9.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-r * 0.35, side * 9);
          ctx.quadraticCurveTo(-r * 1.3, side * 18 + wave, -r * 2.0, side * 12 - wave * 0.45);
          ctx.stroke();
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 5.5;
          ctx.stroke();
        }
      }
    }

    // Broad muscular arcade shoulders / torso jacket
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, r * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Jacket collar / chest stripe
    ctx.fillStyle = accentColor;
    ctx.fillRect(-r * 0.22, -r * 0.72, r * 0.34, r * 1.44);
    ctx.strokeRect(-r * 0.22, -r * 0.72, r * 0.34, r * 1.44);

    // Trailing headband ribbons for Fahd
    if (f.archetype === 'fahd' && f.team !== 'enemy') {
      const wave = Math.sin(time * 12 + f.walkCycle * 3) * 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -4);
      ctx.quadraticCurveTo(-r * 1.15, -10 + wave, -r * 1.55, -2 - wave * 0.5);
      ctx.stroke();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    // Fists & attack extension
    const rightPunch = f.state === 'light' || f.state === 'special' ? lunge : 0;
    const leftPunch = f.state === 'heavy' || f.state === 'special' ? lunge : 0;
    const guardPull = f.state === 'block' ? 10 : 0;

    // Right arm + gloved fist
    const rx = (f.state === 'block' ? r * 0.65 : r * 0.52) + rightPunch + guardPull;
    const ry = f.state === 'block' ? r * 0.32 : r * 0.88 - rightPunch * 0.22;
    // Left arm + gloved fist
    const lx = (f.state === 'block' ? r * 0.65 : r * 0.52) + leftPunch + guardPull;
    const ly = f.state === 'block' ? -r * 0.32 : -r * 0.88 + leftPunch * 0.22;

    // Weapon-specific swing comic arc smears on attack
    if (f.state === 'light' || f.state === 'heavy') {
      const isHeavy = f.state === 'heavy';
      ctx.save();
      ctx.lineCap = 'round';
      if (f.team !== 'enemy' && f.weapon === 'dual_swords') {
        const smearR = isHeavy ? r * 3.1 : r * 2.6;
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = isHeavy ? 14 : 9.5;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(r * 0.2, -r * 0.15, smearR, -1.05, 0.85);
        ctx.stroke();

        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = isHeavy ? 11 : 7.5;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(r * 0.2, r * 0.15, smearR * 0.88, -0.85, 1.05);
        ctx.stroke();

        ctx.strokeStyle = '#FFF7E6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r * 0.2, 0, smearR + 2, -0.8, 0.8);
        ctx.stroke();
      } else if (f.team !== 'enemy' && f.weapon === 'fire_sword') {
        const smearR = isHeavy ? r * 3.2 : r * 2.65;
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = isHeavy ? 24 : 16;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR, -1.0, 1.0);
        ctx.stroke();

        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = isHeavy ? 15 : 10;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR, -0.92, 0.92);
        ctx.stroke();

        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = isHeavy ? 6 : 3.5;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR + 2, -0.78, 0.78);
        ctx.stroke();
      } else if (f.team !== 'enemy' && f.weapon === 'scythe') {
        const smearR = isHeavy ? r * 3.35 : r * 2.85;
        ctx.strokeStyle = '#3B0764';
        ctx.lineWidth = isHeavy ? 22 : 14;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(r * 0.15, 0, smearR, -1.25, 1.15);
        ctx.stroke();

        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = isHeavy ? 13 : 9;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.arc(r * 0.15, 0, smearR, -1.18, 1.08);
        ctx.stroke();

        ctx.strokeStyle = '#F5F3FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r * 0.15, 0, smearR + 3, -1.0, 0.92);
        ctx.stroke();
      } else if (f.team !== 'enemy' && f.weapon === 'red_katana') {
        const smearR = isHeavy ? r * 3.05 : r * 2.55;
        ctx.strokeStyle = INK;
        ctx.lineWidth = isHeavy ? 20 : 14;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR, -0.95, 0.95);
        ctx.stroke();

        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = isHeavy ? 14 : 9.5;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR, -0.95, 0.95);
        ctx.stroke();

        ctx.strokeStyle = '#FFF7E6';
        ctx.lineWidth = isHeavy ? 4.5 : 3;
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR + 2, -0.82, 0.82);
        ctx.stroke();
      } else if (f.team !== 'enemy' && f.weapon === 'katana') {
        const smearR = isHeavy ? r * 2.4 : r * 1.95;
        ctx.strokeStyle = isHeavy ? '#38BDF8' : '#E0F2FE';
        ctx.lineWidth = isHeavy ? 12 : 8;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.arc(r * 0.3, 0, smearR, -0.85, 0.85);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r * 0.3, 0, smearR + 2, -0.7, 0.7);
        ctx.stroke();
      } else if (f.team !== 'enemy' && f.weapon === 'nunchucks') {
        const smearR = isHeavy ? r * 2.05 : r * 1.72;
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = isHeavy ? 8 : 5.5;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(r * 0.35, r * 0.15, smearR, -1.05, 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#FFF7E6';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(r * 0.35, -r * 0.15, smearR * 0.78, -0.8, 1.05);
        ctx.stroke();
      } else if (f.team !== 'enemy' && f.weapon === 'hammer') {
        const smearR = isHeavy ? r * 2.25 : r * 1.75;
        ctx.strokeStyle = isHeavy ? '#F97316' : '#FDE047';
        ctx.lineWidth = isHeavy ? 18 : 11;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(r * 0.25, 0, smearR, -0.95, 0.95);
        ctx.stroke();
      } else {
        ctx.strokeStyle = isHeavy ? '#F59E0B' : '#FFF7E6';
        ctx.lineWidth = isHeavy ? 12 : 7;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(r * 0.35, 0, isHeavy ? r * 1.9 : r * 1.45, -0.75, 0.75);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Block shield arc
    if (f.state === 'block') {
      ctx.save();
      ctx.strokeStyle =
        f.team === 'enemy'
          ? '#38BDF8'
          : f.weapon === 'red_katana'
            ? '#EF4444'
            : f.weapon === 'scythe'
              ? '#A855F7'
              : f.weapon === 'fire_sword'
                ? '#F97316'
                : f.weapon === 'dual_swords'
                  ? '#10B981'
                  : '#38BDF8';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(r * 0.3, 0, r * 1.25, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#FFF7E6';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Special spin burst aura
    if (f.state === 'special') {
      ctx.save();
      const isLegend =
        f.team !== 'enemy' &&
        (f.weapon === 'red_katana' ||
          f.weapon === 'scythe' ||
          f.weapon === 'fire_sword' ||
          f.weapon === 'dual_swords');
      const spinR =
        f.team !== 'enemy' && f.weapon === 'dual_swords'
          ? r * 3.55
          : f.team !== 'enemy' && f.weapon === 'fire_sword'
            ? r * 3.35
            : isLegend
              ? r * 3.15
              : r * 2.25;
      ctx.strokeStyle = f.accentColor;
      ctx.lineWidth = isLegend ? 13 : 8;
      ctx.beginPath();
      ctx.arc(0, 0, spinR, time * 18, time * 18 + Math.PI * 1.48);
      ctx.stroke();
      if (isLegend) {
        ctx.strokeStyle = f.weapon === 'dual_swords' ? '#10B981' : '#FFF7E6';
        ctx.lineWidth = f.weapon === 'dual_swords' ? 7 : 4;
        ctx.beginPath();
        ctx.arc(0, 0, spinR * 0.76, -time * 22, -time * 22 + Math.PI * 1.28);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Signature weapon rendered behind/at fists for clear silhouette
    if (f.team !== 'enemy') {
      this.drawWeapon(ctx, f, rx, ry, lx, ly, time);
    }

    // Draw fists with bold ink outlines
    const fistR = isBoss ? 14 : f.archetype === 'sakhr' ? 12 : 9.5;
    for (const [fx, fy] of [
      [rx, ry],
      [lx, ly],
    ]) {
      ctx.fillStyle = accentColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx, fy, fistR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Knuckle highlight
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(fx + 2, fy - 2, fistR * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head (skin + bold hair/bandana silhouette)
    ctx.fillStyle = f.hurtFlash > 0 ? '#FFFFFF' : f.skinColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(2, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / hood / spiky top silhouette
    ctx.fillStyle = f.hairColor;
    if (f.team !== 'enemy' && (f.archetype === 'barq' || f.archetype === 'lahab' || f.archetype === 'tannin')) {
      // Dramatic spiky comic hair for Barq / Lahab / Tannin
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(-r * 0.88, -r * 0.8);
      ctx.lineTo(-r * 0.45, -r * 0.32);
      ctx.lineTo(-r * 1.04, 0);
      ctx.lineTo(-r * 0.45, r * 0.32);
      ctx.lineTo(-r * 0.88, r * 0.8);
      ctx.lineTo(0, r * 0.62);
      ctx.arc(-2, 0, r * 0.56, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (f.team !== 'enemy' && f.archetype === 'zill') {
      // Pointed shadow assassin hood
      ctx.fillStyle = '#0F0A1F';
      ctx.beginPath();
      ctx.moveTo(4, -r * 0.68);
      ctx.lineTo(-r * 1.02, 0);
      ctx.lineTo(4, r * 0.68);
      ctx.arc(2, 0, r * 0.66, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-2, 0, r * 0.6, Math.PI * 0.55, Math.PI * 1.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Determined brow / glowing eyes for legendary fighters
    ctx.fillStyle =
      f.team === 'enemy'
        ? INK
        : f.archetype === 'barq'
          ? '#EF4444'
          : f.archetype === 'zill'
            ? '#E9D5FF'
            : f.archetype === 'lahab'
              ? '#FACC15'
              : f.archetype === 'tannin'
                ? '#34D399'
                : INK;
    ctx.fillRect(r * 0.28, -7, 5.5, 4);
    ctx.fillRect(r * 0.28, 3, 5.5, 4);

    // KO spinning stars
    if (f.state === 'ko') {
      ctx.fillStyle = '#FACC15';
      for (let i = 0; i < 3; i++) {
        const sa = time * 6 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(r * 0.45 + Math.cos(sa) * 14, Math.sin(sa) * 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    ctx.restore();

    // --- Overhead Player Tag Marker / Mini Health Bar for Enemies ---
    if (f.team === 'p1' || f.team === 'p2') {
      const markerColor = f.team === 'p1' ? '#2563EB' : '#DC2626';
      const label = f.team === 'p1' ? t.p1Label : f.isCpu ? t.cpuLabel : t.p2Label;
      const my = -r - 22;
      ctx.fillStyle = markerColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, my + 12);
      ctx.lineTo(-9, my + 2);
      ctx.lineTo(9, my + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 12px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFF7E6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.strokeText(label, 0, my - 2);
      ctx.fillText(label, 0, my - 2);
    } else if (f.state !== 'ko') {
      const bw = isBoss ? 86 : 46;
      const bh = isBoss ? 10 : 7;
      const bx = -bw / 2;
      const by = -r - 18;
      ctx.fillStyle = INK;
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.fillStyle = '#3F3F46';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = isBoss ? '#F59E0B' : '#EF4444';
      ctx.fillRect(bx, by, bw * Math.max(0, f.hp / f.maxHp), bh);
    }

    ctx.restore();
  }

  private drawWeapon(
    ctx: CanvasRenderingContext2D,
    f: FighterEntity,
    rx: number,
    ry: number,
    lx: number,
    ly: number,
    time: number
  ) {
    const r = f.radius;
    const atkP =
      f.state === 'light' || f.state === 'heavy'
        ? 1 - f.stateTimer / Math.max(0.01, f.stateDuration)
        : 0;

    if (f.weapon === 'katana' || f.weapon === 'red_katana') {
      const isRed = f.weapon === 'red_katana';
      const bladeLen = isRed ? r * 2.55 : r * 1.98;
      const bladeW = isRed ? 8 : 6;
      const hiltLen = isRed ? 18 : 14;

      let swingAng = -0.32;
      if (f.state === 'light') {
        swingAng = -1.15 + atkP * 2.35;
      } else if (f.state === 'heavy') {
        swingAng = 1.25 - atkP * 2.55;
      } else if (f.state === 'special') {
        swingAng = time * 26;
      } else if (f.state === 'block') {
        swingAng = -1.35;
      }

      const handX = f.state === 'special' ? 0 : rx;
      const handY = f.state === 'special' ? 0 : ry;

      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(swingAng);

      // Wrapped handle (tsuka)
      ctx.fillStyle = isRed ? '#18181B' : '#1E3A8A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.fillRect(-hiltLen, -3.5, hiltLen, 7);
      ctx.strokeRect(-hiltLen, -3.5, hiltLen, 7);

      // Diamond cord wrap accents
      ctx.fillStyle = isRed ? '#EF4444' : '#FACC15';
      for (let hx = -hiltLen + 3; hx < -2; hx += 5) {
        ctx.fillRect(hx, -2.5, 2.5, 5);
      }

      // Guard (tsuba)
      ctx.fillStyle = isRed ? '#DC2626' : '#F59E0B';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle curved Japanese katana blade
      ctx.beginPath();
      ctx.moveTo(2, -bladeW * 0.45);
      ctx.quadraticCurveTo(bladeLen * 0.55, -bladeW * 0.72, bladeLen, -bladeW * 0.15);
      ctx.lineTo(bladeLen + 8, 1.5); // razor kissaki tip
      ctx.quadraticCurveTo(bladeLen * 0.55, bladeW * 0.38, 2, bladeW * 0.45);
      ctx.closePath();

      if (isRed) {
        const grad = ctx.createLinearGradient(0, 0, bladeLen + 8, 0);
        grad.addColorStop(0, '#991B1B');
        grad.addColorStop(0.5, '#EF4444');
        grad.addColorStop(1, '#FCA5A5');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = '#E2E8F0';
      }
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Gleaming razor hamon edge highlight
      ctx.strokeStyle = '#FFF7E6';
      ctx.lineWidth = isRed ? 2.2 : 1.7;
      ctx.beginPath();
      ctx.moveTo(4, bladeW * 0.2);
      ctx.quadraticCurveTo(bladeLen * 0.55, bladeW * 0.12, bladeLen + 5, 1.1);
      ctx.stroke();

      // Crackling red lightning bolts running down Barq's blade
      if (isRed) {
        ctx.strokeStyle = time % 0.16 < 0.08 ? '#FFF7E6' : '#EF4444';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(6, -1);
        ctx.lineTo(bladeLen * 0.28, Math.sin(time * 42) * 7);
        ctx.lineTo(bladeLen * 0.52, -Math.cos(time * 38) * 6);
        ctx.lineTo(bladeLen * 0.78, Math.sin(time * 50) * 7);
        ctx.lineTo(bladeLen + 4, 0);
        ctx.stroke();
      }

      ctx.restore();
      return;
    }

    if (f.weapon === 'nunchucks') {
      const spin =
        f.state === 'special'
          ? time * 28
          : f.state === 'light'
            ? -1.2 + atkP * 2.8
            : f.state === 'heavy'
              ? 1.1 - atkP * 3.1
              : Math.sin(time * 5) * 0.16 + 0.55;

      // Primary spinning nunchuck in right hand
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(spin);

      // Held handle baton
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-10, -4, 24, 8);
      ctx.strokeRect(-10, -4, 24, 8);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(9, -4, 5, 8);

      // Metallic chain links
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([4, 3]);
      const whipX = f.state === 'light' || f.state === 'heavy' || f.state === 'special' ? 30 : 25;
      const whipY = f.state === 'light' || f.state === 'heavy' || f.state === 'special' ? 6 : 12;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(whipX, whipY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Flailing outer baton
      ctx.translate(whipX, whipY);
      ctx.rotate(
        f.state === 'light' || f.state === 'heavy' || f.state === 'special'
          ? time * 22
          : 0.9
      );
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-2, -4.5, 25, 9);
      ctx.strokeRect(-2, -4.5, 25, 9);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(18, -4.5, 5, 9);
      ctx.restore();

      // Secondary guard baton tucked in left fist
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(-0.65);
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.fillRect(-6, -3.5, 18, 7);
      ctx.strokeRect(-6, -3.5, 18, 7);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(7, -3.5, 4, 7);
      ctx.restore();
      return;
    }

    if (f.weapon === 'hammer') {
      const swingAng =
        f.state === 'special'
          ? time * 19
          : f.state === 'heavy'
            ? -1.45 + atkP * 2.95
            : f.state === 'light'
              ? -0.95 + atkP * 1.9
              : f.state === 'block'
                ? -1.35
                : -0.45;

      const hx = f.state === 'special' ? 0 : (rx + lx) * 0.5 + 8;
      const hy = f.state === 'special' ? 0 : (ry + ly) * 0.1 + r * 0.55;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(swingAng);

      // Thick wooden war-hammer shaft
      ctx.fillStyle = '#92400E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.fillRect(-16, -4.5, 62, 9);
      ctx.strokeRect(-16, -4.5, 62, 9);

      // Iron pommel cap
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(-16, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Heavy steel hammer head with amber industrial bands
      ctx.fillStyle = '#475569';
      ctx.fillRect(36, -21, 26, 42);
      ctx.strokeRect(36, -21, 26, 42);

      // Bright bevel plates on hammer faces
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(39, -19, 20, 7);
      ctx.fillRect(39, 12, 20, 7);

      // Amber power bands
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(36, -6, 26, 12);
      ctx.strokeRect(36, -6, 26, 12);

      ctx.restore();
      return;
    }

    if (f.weapon === 'scythe') {
      const swingAng =
        f.state === 'special'
          ? time * 24
          : f.state === 'heavy'
            ? 1.55 - atkP * 3.1
            : f.state === 'light'
              ? -1.3 + atkP * 2.6
              : f.state === 'block'
                ? -1.4
                : -0.5;

      const sx = f.state === 'special' ? 0 : rx;
      const sy = f.state === 'special' ? 0 : ry * 0.8;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(swingAng);

      // Long dark obsidian polearm shaft
      ctx.fillStyle = '#1E1B4B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.fillRect(-26, -3.5, 92, 7);
      ctx.strokeRect(-26, -3.5, 92, 7);

      // Violet grip rings
      ctx.fillStyle = '#A855F7';
      ctx.fillRect(-6, -4, 6, 8);
      ctx.fillRect(58, -4.5, 7, 9);

      // Sweeping crescent shadow reaper blade
      ctx.beginPath();
      ctx.moveTo(64, -3);
      ctx.quadraticCurveTo(78, -42, 24, -56);
      ctx.quadraticCurveTo(56, -30, 56, 2);
      ctx.closePath();
      const grad = ctx.createLinearGradient(24, -56, 66, 0);
      grad.addColorStop(0, '#F5F3FF');
      grad.addColorStop(0.55, '#A855F7');
      grad.addColorStop(1, '#3B0764');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Inner spectral edge highlight
      ctx.strokeStyle = '#F5F3FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, -53);
      ctx.quadraticCurveTo(59, -30, 58, -2);
      ctx.stroke();

      ctx.restore();
      return;
    }

    if (f.weapon === 'fire_sword') {
      const swingAng =
        f.state === 'special'
          ? time * 21
          : f.state === 'heavy'
            ? -1.4 + atkP * 2.8
            : f.state === 'light'
              ? 1.15 - atkP * 2.35
              : f.state === 'block'
                ? -1.35
                : -0.35;

      const fx = f.state === 'special' ? 0 : rx;
      const fy = f.state === 'special' ? 0 : ry * 0.88;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(swingAng);

      // Heavy bronze hilt
      ctx.fillStyle = '#451A03';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.fillRect(-18, -4, 18, 8);
      ctx.strokeRect(-18, -4, 18, 8);

      // Fiery wing cross-guard
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-2, -13, 8, 26);
      ctx.strokeRect(-2, -13, 8, 26);

      // Broad jagged molten greatsword blade
      const bladeLen = r * 2.6;
      ctx.beginPath();
      ctx.moveTo(6, -7.5);
      ctx.lineTo(bladeLen * 0.4, -10.5);
      ctx.lineTo(bladeLen * 0.55, -7);
      ctx.lineTo(bladeLen * 0.82, -10);
      ctx.lineTo(bladeLen + 11, 0);
      ctx.lineTo(bladeLen * 0.82, 10);
      ctx.lineTo(bladeLen * 0.55, 7);
      ctx.lineTo(bladeLen * 0.4, 10.5);
      ctx.lineTo(6, 7.5);
      ctx.closePath();

      const grad = ctx.createLinearGradient(6, 0, bladeLen + 11, 0);
      grad.addColorStop(0, '#991B1B');
      grad.addColorStop(0.45, '#F97316');
      grad.addColorStop(0.85, '#FACC15');
      grad.addColorStop(1, '#FFFBEB');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Dancing white-hot flame vein along blade
      ctx.strokeStyle = '#FFFBEB';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(bladeLen * 0.35, Math.sin(time * 36) * 4);
      ctx.lineTo(bladeLen * 0.7, -Math.cos(time * 30) * 4);
      ctx.lineTo(bladeLen + 6, 0);
      ctx.stroke();

      ctx.restore();
      return;
    }

    if (f.weapon === 'dual_swords') {
      const bladeLen = r * 2.25;
      const drawDragonBlade = (
        handX: number,
        handY: number,
        ang: number
      ) => {
        ctx.save();
        ctx.translate(handX, handY);
        ctx.rotate(ang);

        // Imperial gold hilt
        ctx.fillStyle = '#022C22';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.fillRect(-14, -3.5, 14, 7);
        ctx.strokeRect(-14, -3.5, 14, 7);

        // Golden dragon guard
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Sleek curved emerald-gold twin blade
        ctx.beginPath();
        ctx.moveTo(2, -4.2);
        ctx.quadraticCurveTo(bladeLen * 0.55, -6.5, bladeLen, -1.5);
        ctx.lineTo(bladeLen + 10, 1);
        ctx.quadraticCurveTo(bladeLen * 0.55, 4.5, 2, 4.2);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, 0, bladeLen + 10, 0);
        grad.addColorStop(0, '#047857');
        grad.addColorStop(0.55, '#10B981');
        grad.addColorStop(0.88, '#FACC15');
        grad.addColorStop(1, '#FFFBEB');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Bright golden dragon ridge
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(4, 1);
        ctx.quadraticCurveTo(bladeLen * 0.55, 1, bladeLen + 7, 0.8);
        ctx.stroke();

        ctx.restore();
      };

      const rAng =
        f.state === 'special'
          ? time * 29
          : f.state === 'light'
            ? -1.15 + atkP * 2.4
            : f.state === 'heavy'
              ? 1.25 - atkP * 2.55
              : f.state === 'block'
                ? -1.25
                : -0.3;
      const lAng =
        f.state === 'special'
          ? time * 29 + Math.PI
          : f.state === 'light'
            ? 1.15 - atkP * 2.4
            : f.state === 'heavy'
              ? -1.25 + atkP * 2.55
              : f.state === 'block'
                ? 1.25
                : 0.3;

      drawDragonBlade(f.state === 'special' ? 0 : rx, f.state === 'special' ? 0 : ry, rAng);
      drawDragonBlade(f.state === 'special' ? 0 : lx, f.state === 'special' ? 0 : ly, lAng);
    }
  }

  private drawCallout(ctx: CanvasRenderingContext2D, c: ComicCallout, t: TranslationPack) {
    const p = c.age / c.life;
    const pop = p < 0.16 ? 0.5 + (p / 0.16) * 0.72 : 1.22 - (p - 0.16) * 0.25;
    const alpha = p > 0.65 ? Math.max(0, 1 - (p - 0.65) / 0.35) : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.scale(c.scale * pop, c.scale * pop);

    // Jagged comic starburst polygon behind the impact word
    const spikes = c.big ? 11 : 8;
    const outerR = c.big ? 56 : 36;
    const innerR = outerR * 0.64;
    ctx.fillStyle = c.accent;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const rr = i % 2 === 0 ? outerR : innerR;
      const px = Math.cos(a) * rr * 1.25;
      const py = Math.sin(a) * rr * 0.72;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const isArabic = t.dir === 'rtl';
    ctx.font = `${c.big ? 30 : 21}px ${isArabic ? "'Lalezar', 'Cairo', sans-serif" : "'Bangers', 'Cairo', sans-serif"}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeText(c.text, 0, 2);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, 0, 2);

    ctx.restore();
  }
}
