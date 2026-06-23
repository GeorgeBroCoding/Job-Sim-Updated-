import type { Job, ShopItem } from './state';

export interface SeasonalJob extends Job { isSeasonal: true; startDate: string; endDate: string; }
export interface SeasonalItem extends ShopItem { isSeasonal: true; startDate: string; endDate: string; }

export function isSeasonalActive(item: { startDate: string; endDate: string }): boolean {
  const now = new Date();
  const mmdd = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  return mmdd >= item.startDate && mmdd <= item.endDate;
}

export const SEASONAL_JOBS: SeasonalJob[] = [
  { id: "holiday_market_vendor", title: "Holiday Market Vendor", emoji: "🎄", tier: "starter", rate: 15, currency: "dollars", desc: "Selling handmade gifts from a snowy market stall.", setting: "An outdoor holiday market where every customer has strong opinions about nutmeg.", skills: ["cold weather resilience", "gift wrapping speed", "festive small talk"], quirks: "Someone tries to barter with holiday spirit instead of money at least once an hour.", setPieces: ["outdoor","counter","npc","crate","terrain"], forged: false, musicMood: "cozy", isSeasonal: true, startDate: "12-01", endDate: "12-31" },
  { id: "halloween_haunter", title: "Haunted House Actor", emoji: "👻", tier: "starter", rate: 13, currency: "dollars", desc: "Scaring people professionally in a purpose-built haunted attraction.", setting: "A fog-machine-heavy haunted house where the jump scare timing is both art and science.", skills: ["timing jump scares", "staying in character", "reading the audience"], quirks: "Someone screams before you do anything, every single time.", setPieces: ["indoor","door","npc","crate","light"], forged: false, musicMood: "tense", isSeasonal: true, startDate: "10-01", endDate: "10-31" },
];

export const SEASONAL_ITEMS: SeasonalItem[] = [
  { id: "pumpkin_spice_latte", name: "Pumpkin Spice Latte", emoji: "🎃", category: "Food & Drink", price: 6, currency: "dollars", desc: "Seasonal and atmospheric. Purely decorative vibes.", isSeasonal: true, startDate: "10-01", endDate: "10-31" },
  { id: "gingerbread_house", name: "Gingerbread House Kit", emoji: "🏠", category: "Decoration", price: 22, currency: "dollars", desc: "Purely decorative — structurally questionable but festive.", isSeasonal: true, startDate: "12-01", endDate: "12-31" },
  { id: "jack_o_lantern", name: "Jack-o-Lantern", emoji: "🎃", category: "Decoration", price: 12, currency: "dollars", desc: "Purely decorative — glows mysteriously without any candle.", isSeasonal: true, startDate: "10-01", endDate: "10-31" },
];
