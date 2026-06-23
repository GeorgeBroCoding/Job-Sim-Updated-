import type { Currency, Tier, TierInfo } from "./state";

export const TIERS: Record<Tier, TierInfo> = {
  starter: { label: "Starter",        req: 0,      accent: "#6fae5e" },
  skilled: { label: "Skilled Trade",  req: 4000,   accent: "#3f7fd1" },
  pro:     { label: "Professional",   req: 20000,  accent: "#9a6fd6" },
  elite:   { label: "Elite",          req: 75000,  accent: "#d1703f" },
  legend:  { label: "Legendary",      req: 250000, accent: "#d4a13d" },
  mythic:  { label: "Fantasy & Myth", req: 750000, accent: "#c44fb0" },
};

export const TIER_ORDER: Tier[] = ["starter", "skilled", "pro", "elite", "legend", "mythic"];

export function formatMoney(amount: number, currency: Currency): string {
  if (currency === "dollars") return `$${amount.toLocaleString()}`;
  return `${amount.toLocaleString()} gold`;
}

export function isJobUnlocked(tier: Tier, dollars: number): boolean {
  return dollars >= TIERS[tier].req;
}

export function nextLockedTier(dollars: number): Tier | null {
  for (const tier of TIER_ORDER) {
    if (dollars < TIERS[tier].req) return tier;
  }
  return null;
}
