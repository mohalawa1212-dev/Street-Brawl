import type { FighterArchetype, FighterSpec } from './types';

export const BARQ_UNLOCK_WAVES = 5;

export const BASE_FIGHTERS: FighterArchetype[] = ['fahd', 'raad', 'sakhr'];

export const UNLOCK_STREAKS: Partial<Record<FighterArchetype, number>> = {
  barq: 5,
  zill: 10,
  lahab: 15,
  tannin: 20,
};

export const UNLOCKABLE_ORDER: FighterArchetype[] = ['barq', 'zill', 'lahab', 'tannin'];

export const FIGHTER_ORDER: FighterArchetype[] = [
  'fahd',
  'raad',
  'sakhr',
  'barq',
  'zill',
  'lahab',
  'tannin',
];

export function isFighterUnlocked(id: FighterArchetype, unlocked: FighterArchetype[]): boolean {
  if (!UNLOCK_STREAKS[id]) return true;
  return unlocked.includes(id);
}

export const FIGHTER_SPECS: Record<FighterArchetype, FighterSpec> = {
  fahd: {
    id: 'fahd',
    weapon: 'katana',
    maxHp: 130,
    speed: 280,
    lightDmg: 12,
    heavyDmg: 24,
    specialDmg: 38,
    lightRange: 76,
    heavyRange: 96,
    specialRadius: 142,
    superGainMult: 1.0,
    radius: 26,
    primaryColor: '#2563EB', // Cobalt hero jacket
    secondaryColor: '#1E3A8A',
    accentColor: '#F59E0B', // Golden headband & wraps
    skinColor: '#E8B894',
    hairColor: '#1F1B24',
    statBars: { hp: 4, speed: 4, power: 4 },
  },
  raad: {
    id: 'raad',
    weapon: 'nunchucks',
    maxHp: 108,
    speed: 344,
    lightDmg: 10,
    heavyDmg: 19,
    specialDmg: 32,
    lightRange: 72,
    heavyRange: 88,
    specialRadius: 126,
    superGainMult: 1.38,
    radius: 24,
    primaryColor: '#0EA5E9', // Electric sky vest
    secondaryColor: '#0F172A',
    accentColor: '#FACC15', // Lightning tape & nunchucks
    skinColor: '#F1C6A4',
    hairColor: '#3B2314',
    statBars: { hp: 3, speed: 5, power: 3 },
  },
  sakhr: {
    id: 'sakhr',
    weapon: 'hammer',
    maxHp: 170,
    speed: 226,
    lightDmg: 16,
    heavyDmg: 32,
    specialDmg: 46,
    lightRange: 78,
    heavyRange: 102,
    specialRadius: 168,
    superGainMult: 0.92,
    radius: 31,
    primaryColor: '#DC2626', // Crimson brawler gear
    secondaryColor: '#450A0A',
    accentColor: '#FB923C', // Amber wraps
    skinColor: '#C98F68',
    hairColor: '#141118',
    statBars: { hp: 5, speed: 2, power: 5 },
  },
  barq: {
    id: 'barq',
    weapon: 'red_katana',
    maxHp: 155,
    speed: 356,
    lightDmg: 18,
    heavyDmg: 36,
    specialDmg: 58,
    lightRange: 96,
    heavyRange: 118,
    specialRadius: 190,
    superGainMult: 1.45,
    radius: 26,
    primaryColor: '#18181B', // Obsidian storm haori coat
    secondaryColor: '#7F1D1D',
    accentColor: '#EF4444', // Blazing crimson lightning & katana
    skinColor: '#EBC3A0',
    hairColor: '#FFFFFF', // White lightning hair
    statBars: { hp: 5, speed: 5, power: 5 },
  },
  zill: {
    id: 'zill',
    weapon: 'scythe',
    maxHp: 162,
    speed: 372,
    lightDmg: 19,
    heavyDmg: 40,
    specialDmg: 64,
    lightRange: 112,
    heavyRange: 136,
    specialRadius: 210,
    superGainMult: 1.5,
    radius: 26,
    primaryColor: '#1E1B4B', // Midnight indigo shadow cloak
    secondaryColor: '#0F0A1F',
    accentColor: '#A855F7', // Spectral violet shadow edge
    skinColor: '#E4D5C7',
    hairColor: '#312E81',
    statBars: { hp: 5, speed: 5, power: 5 },
  },
  lahab: {
    id: 'lahab',
    weapon: 'fire_sword',
    maxHp: 188,
    speed: 332,
    lightDmg: 22,
    heavyDmg: 46,
    specialDmg: 74,
    lightRange: 106,
    heavyRange: 132,
    specialRadius: 224,
    superGainMult: 1.48,
    radius: 28,
    primaryColor: '#7C2D12', // Charred magma armor
    secondaryColor: '#290E06',
    accentColor: '#F97316', // Molten inferno flame
    skinColor: '#E2AC84',
    hairColor: '#FACC15', // Flame-bright spiked hair
    statBars: { hp: 5, speed: 4, power: 5 },
  },
  tannin: {
    id: 'tannin',
    weapon: 'dual_swords',
    maxHp: 205,
    speed: 392,
    lightDmg: 24,
    heavyDmg: 48,
    specialDmg: 82,
    lightRange: 104,
    heavyRange: 128,
    specialRadius: 238,
    superGainMult: 1.65,
    radius: 27,
    primaryColor: '#064E3B', // Imperial jade dragon robe
    secondaryColor: '#022C22',
    accentColor: '#FACC15', // Polished sovereign gold
    skinColor: '#ECC7A4',
    hairColor: '#111827',
    statBars: { hp: 5, speed: 5, power: 5 },
  },
};

export const P2_ALT_PALETTE = {
  primaryColor: '#DC2626',
  secondaryColor: '#7F1D1D',
  accentColor: '#FDE047',
};

export const THUG_PALETTES = [
  { primary: '#6D28D9', secondary: '#2E1065', accent: '#EAB308', skin: '#DCA982', hair: '#1A1621' },
  { primary: '#047857', secondary: '#064E3B', accent: '#F97316', skin: '#E9BE9C', hair: '#2E1F14' },
  { primary: '#B45309', secondary: '#451A03', accent: '#38BDF8', skin: '#C48A62', hair: '#141118' },
];
