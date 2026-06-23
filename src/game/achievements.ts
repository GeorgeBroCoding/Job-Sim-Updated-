import type { GameState } from "./state";

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  grantsTitle?: string;
  check: (state: GameState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_shift",
    title: "First Shift",
    emoji: "🎯",
    desc: "Complete your very first resolved turn.",
    check: (s) => s.ledger.filter((e) => e.action === "action_resolved").length >= 1,
  },
  {
    id: "ledger_started",
    title: "Ledger Started",
    emoji: "📋",
    desc: "Reach a 5-entry career ledger.",
    check: (s) => s.ledger.length >= 5,
  },
  {
    id: "job_hopper",
    title: "Job Hopper",
    emoji: "🔀",
    desc: "Switch jobs 3 times in one session.",
    check: (s) => s.ledger.filter((e) => e.action === "switched").length >= 3,
  },
  {
    id: "big_spender",
    title: "Big Spender",
    emoji: "💸",
    desc: "Accumulate 5,000 total dollars earned.",
    grantsTitle: "High Roller",
    check: (s) =>
      s.ledger
        .filter((e) => e.action === "action_resolved" && (e.amount ?? 0) > 0)
        .reduce((sum, e) => sum + (e.amount ?? 0), 0) >= 5000,
  },
  {
    id: "gold_rush",
    title: "Gold Rush",
    emoji: "✨",
    desc: "Earn 10,000 gold lifetime.",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "gold" && e.action === "action_resolved")
        .reduce((sum, e) => sum + (e.amount ?? 0), 0) >= 10000,
  },
  {
    id: "six_figures",
    title: "Six Figures",
    emoji: "💰",
    desc: "Reach $100,000 lifetime dollars earned.",
    grantsTitle: "Six-Figure Earner",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "dollars" && e.action === "action_resolved")
        .reduce((sum, e) => sum + (e.amount ?? 0), 0) >= 100000,
  },
  {
    id: "tier_skilled",
    title: "Tier Climber",
    emoji: "📈",
    desc: "Earn $4,000 total to unlock the Skilled Trade tier.",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "dollars" && e.action === "action_resolved" && (e.amount ?? 0) > 0)
        .reduce((a, e) => a + (e.amount ?? 0), 0) >= 4000,
  },
  {
    id: "tier_pro",
    title: "Tier Climber II",
    emoji: "📊",
    desc: "Earn $20,000 total to unlock the Professional tier.",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "dollars" && e.action === "action_resolved" && (e.amount ?? 0) > 0)
        .reduce((a, e) => a + (e.amount ?? 0), 0) >= 20000,
  },
  {
    id: "tier_elite",
    title: "Tier Climber III",
    emoji: "🏆",
    desc: "Earn $75,000 total to unlock the Elite tier.",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "dollars" && e.action === "action_resolved" && (e.amount ?? 0) > 0)
        .reduce((a, e) => a + (e.amount ?? 0), 0) >= 75000,
  },
  {
    id: "tier_legend",
    title: "Tier Climber IV",
    emoji: "⭐",
    desc: "Earn $250,000 total to unlock the Legendary tier.",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "dollars" && e.action === "action_resolved" && (e.amount ?? 0) > 0)
        .reduce((a, e) => a + (e.amount ?? 0), 0) >= 250000,
  },
  {
    id: "tier_mythic",
    title: "Mythical",
    emoji: "🌟",
    desc: "Earn $750,000 total to unlock the Fantasy & Myth tier.",
    grantsTitle: "Dragon's Bane",
    check: (s) =>
      s.ledger
        .filter((e) => e.currency === "dollars" && e.action === "action_resolved" && (e.amount ?? 0) > 0)
        .reduce((a, e) => a + (e.amount ?? 0), 0) >= 750000,
  },
  {
    id: "forge_master",
    title: "Forge Master",
    emoji: "⚒️",
    desc: "Forge 5 distinct jobs.",
    check: (s) => s.discoveredJobs.filter((j) => j.forged).length >= 5,
  },
  {
    id: "surprise_me",
    title: "Surprise Me",
    emoji: "🎲",
    desc: "Use the Surprise Me forge option at least once.",
    check: (s) => s.ledger.some((e) => e.action === "forged" && e.jobTitle.includes("Surprise")),
  },
  {
    id: "decorator",
    title: "Decorator",
    emoji: "🎨",
    desc: "Own 5 Decoration items at once.",
    check: (s) => {
      const decorIds = new Set([
        "houseplant", "framed_photo", "neon_sign", "rug", "string_lights",
        "wall_clock", "snow_globe", "bonsai",
      ]);
      return s.inventory
        .filter((i) => i.itemId.startsWith("dec_") || decorIds.has(i.itemId))
        .reduce((sum, i) => sum + i.qty, 0) >= 5;
    },
  },
  {
    id: "armed",
    title: "Armed and Dangerous",
    emoji: "⚔️",
    desc: "Own 3 distinct Weapons items at once.",
    check: (s) => {
      const weaponIds = new Set([
        "pocket_knife", "baseball_bat", "pistol", "hunting_rifle",
        "shotgun", "riot_shield", "flamethrower", "enchanted_sword",
        "fire_wand", "frost_bow",
      ]);
      return s.inventory.filter((i) => weaponIds.has(i.itemId)).length >= 3;
    },
  },
  {
    id: "well_stocked",
    title: "Well-Stocked",
    emoji: "🏪",
    desc: "Own at least one item from every shop category.",
    check: (s) => {
      const cats = new Set(s.inventory.map((i) => i.itemId.split("_")[0]));
      return cats.size >= 5;
    },
  },
  {
    id: "survivor",
    title: "Survivor",
    emoji: "💪",
    desc: "Complete a shift while at or below 10 energy.",
    check: (s) =>
      s.ledger.some((e) => e.action === "action_resolved") && s.energy <= 10,
  },
  {
    id: "quick_reflexes",
    title: "Quick Reflexes",
    emoji: "⚡",
    desc: 'Score a "great" result on a reflex check.',
    check: (s) =>
      s.ledger.some(
        (e) => e.action === "action_resolved" && (e.jobTitle ?? "").includes("[Reflex:great]")
      ),
  },
  {
    id: "eventful",
    title: "Eventful",
    emoji: "🌪️",
    desc: "Experience 5 flagged events lifetime.",
    check: (s) => s.shiftLog.filter((e) => e.isEvent).length >= 5,
  },
  {
    id: "career_changer",
    title: "Career Changer",
    emoji: "🔄",
    desc: "Work in jobs from 3 different tiers in one session.",
    check: (s) => {
      const jobTitles = new Set(
        s.ledger
          .filter((e) => e.action === "started" || e.action === "switched")
          .map((e) => e.jobTitle)
      );
      return jobTitles.size >= 3;
    },
  },
  {
    id: "loyal",
    title: "Loyal",
    emoji: "🤝",
    desc: "Complete 10 shifts in a single job without switching.",
    check: (s) => {
      let maxStreak = 0;
      let cur = 0;
      let lastJob = "";
      for (const e of s.ledger) {
        if (e.action === "switched" || e.action === "started") {
          cur = 0;
          lastJob = e.jobTitle;
        } else if (e.action === "action_resolved" && e.jobTitle === lastJob) {
          cur++;
          maxStreak = Math.max(maxStreak, cur);
        }
      }
      return maxStreak >= 10;
    },
  },
];
