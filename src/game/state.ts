// ─── Types ────────────────────────────────────────────────────────────────────
import type { SceneConditions } from './sceneConditions';

export interface PlayerAppearance {
  skinTone: string;
  outfitColor: string;
  outfitStyle: "casual" | "formal" | "rugged" | "fantasy-robes" | "armor";
  accessory: "none" | "glasses" | "hat" | "bandana" | "cape";
}

export type Currency = "dollars" | "gold";
export type Tier = "starter" | "skilled" | "pro" | "elite" | "legend" | "mythic";

export interface TierInfo {
  label: string;
  req: number;
  accent: string;
}

export type SetPieceKind =
  | "indoor" | "outdoor"
  | "counter" | "table" | "npc" | "door" | "window"
  | "terrain" | "crate" | "rock" | "light" | "creature";

export interface Job {
  id: string;
  title: string;
  emoji: string;
  tier: Tier;
  rate: number;
  currency: Currency;
  desc: string;
  setting: string;
  skills: string[];
  quirks: string;
  setPieces: SetPieceKind[];
  forged: boolean;
  musicMood: "cozy" | "tense" | "whimsical";
  interviewFlavor?: string;
}

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  category: ShopCategory;
  price: number;
  currency: Currency;
  desc: string;
}

export type ShopCategory =
  | "Food & Drink"
  | "Tools & Supplies"
  | "Weapons"
  | "Magic & Fantasy"
  | "Vehicles & Property"
  | "Wellness"
  | "Decoration"
  | "Pets";

export interface InventoryEntry {
  itemId: string;
  name: string;
  emoji: string;
  qty: number;
  currency: Currency;
}

export interface LedgerEntry {
  jobTitle: string;
  jobEmoji: string;
  action: "started" | "switched" | "action_resolved" | "forged";
  amount?: number;
  currency?: Currency;
  shiftNumber?: number;
  timestamp: number;
}

export interface NPCRelationship {
  name: string;
  value: number; // 0-100, starts at 50
  firstSeenShift: number;
  lastSeenShift: number;
}

export interface PrestigeData {
  level: number;
  earnedBonusPct: number; // level * 10
}

export interface GameState {
  screen: "title" | "pick" | "loading" | "game";
  wallet: { dollars: number; gold: number };
  inventory: InventoryEntry[];
  energy: number;
  ledger: LedgerEntry[];
  discoveredJobs: Job[];
  activeJob: Job | null;
  shiftNumber: number;
  gmHistory: GMTurn[];
  currentNarration: string;
  currentOptions: string[];
  currentIsEvent: boolean;
  pendingMiniGame: unknown | null;
  loadingTurn: boolean;
  errorMessage: string | null;
  shopOpen: boolean;
  jobShopOpen: boolean;
  shiftLogOpen: boolean;
  shiftLog: { narration: string; earned: number; isEvent: boolean; shiftNumber: number }[];
  achievementsUnlocked: { id: string; unlockedAt: number; shiftNumber: number }[];
  achievementsOpen: boolean;
  regularsOpen: boolean;
  streak: { count: number; lastPlayedDate: string };
  rewardItems: InventoryEntry[];
  npcRelationships: Record<string, NPCRelationship>;
  firedJobs: Record<string, number>;
  consecutiveNegativeTurns: number;
  activeCompanionId: string | null;
  appearance: PlayerAppearance;
  customizationOpen: boolean;
  sceneConditions: SceneConditions;
  activeSideHustleJobId: string | null;
  turnsSinceLastSideHustleTick: number;
  chaosLevel: "mellow" | "standard" | "chaotic";
  muted: boolean;
  hasSeenNarratorIntro: boolean;
  comboCount: number;
  photoModeOpen: boolean;
  galleryOpen: boolean;
  selectedTitle: string | null;
  seenInterviewFlavorJobIds: string[];
  prestige: PrestigeData | null;
  settingsOpen: boolean;
}

export interface GMTurn {
  role: "user" | "assistant";
  content: string;
}

// ─── Initial State ─────────────────────────────────────────────────────────────

export function createInitialState(): GameState {
  return {
    screen: "title",
    wallet: { dollars: 0, gold: 0 },
    inventory: [],
    energy: 100,
    ledger: [],
    discoveredJobs: [],
    activeJob: null,
    shiftNumber: 0,
    gmHistory: [],
    currentNarration: "",
    currentOptions: [],
    currentIsEvent: false,
    pendingMiniGame: null,
    loadingTurn: false,
    errorMessage: null,
    shopOpen: false,
    jobShopOpen: false,
    shiftLogOpen: false,
    shiftLog: [],
    achievementsUnlocked: [],
    achievementsOpen: false,
    regularsOpen: false,
    streak: { count: 0, lastPlayedDate: "" },
    rewardItems: [],
    npcRelationships: {},
    firedJobs: {},
    consecutiveNegativeTurns: 0,
    activeCompanionId: null,
    appearance: { skinTone: "#c8a07a", outfitColor: "#2a4a7a", outfitStyle: "casual", accessory: "none" },
    customizationOpen: false,
    sceneConditions: { timeOfDay: "day", weather: "clear", holiday: "none" },
    activeSideHustleJobId: null,
    turnsSinceLastSideHustleTick: 0,
    chaosLevel: "standard",
    muted: false,
    hasSeenNarratorIntro: false,
    comboCount: 0,
    photoModeOpen: false,
    galleryOpen: false,
    selectedTitle: null,
    seenInterviewFlavorJobIds: [],
    prestige: null,
    settingsOpen: false,
  };
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export type GameAction =
  | { type: "SET_SCREEN"; screen: GameState["screen"] }
  | { type: "SET_ACTIVE_JOB"; job: Job }
  | { type: "SET_NARRATION"; narration: string; options: string[]; isEvent?: boolean }
  | { type: "TAKE_ACTION_START"; userText: string }
  | { type: "TAKE_ACTION_SUCCESS"; earned: number; currency: Currency; energyCost: number; narration: string }
  | { type: "TAKE_ACTION_FAIL"; error: string }
  | { type: "OPEN_SHOP" }
  | { type: "CLOSE_SHOP" }
  | { type: "OPEN_JOB_SHOP" }
  | { type: "CLOSE_JOB_SHOP" }
  | { type: "OPEN_SHIFT_LOG" }
  | { type: "CLOSE_SHIFT_LOG" }
  | { type: "BUY_ITEM"; item: ShopItem }
  | { type: "SWITCH_JOB"; job: Job }
  | { type: "ADD_DISCOVERED_JOB"; job: Job }
  | { type: "TICK_ENERGY" }
  | { type: "DISMISS_ERROR" }
  | { type: "RESET_GAME" }
  | { type: "ADD_GM_HISTORY"; turn: GMTurn }
  | { type: "SET_LOADING_TURN"; loading: boolean }
  | { type: "SET_ERROR"; message: string | null }
  | { type: "RESOLVE_TURN"; narration: string; options: string[]; earned: number; currency: Currency; isEvent: boolean; npcUpdates: { name: string; delta: number }[] }
  | { type: "UNLOCK_ACHIEVEMENT"; id: string; timestamp: number; shiftNumber: number }
  | { type: "UPDATE_STREAK"; count: number; lastPlayedDate: string }
  | { type: "ADD_REWARD_ITEM"; item: InventoryEntry }
  | { type: "UPDATE_NPC_RELATIONSHIPS"; updates: { name: string; delta: number }[]; shiftNumber: number }
  | { type: "FIRE_FROM_JOB"; jobId: string }
  | { type: "OPEN_ACHIEVEMENTS" }
  | { type: "CLOSE_ACHIEVEMENTS" }
  | { type: "OPEN_REGULARS" }
  | { type: "CLOSE_REGULARS" }
  | { type: "SET_ACTIVE_COMPANION"; companionId: string | null }
  | { type: "UPDATE_APPEARANCE"; appearance: Partial<PlayerAppearance> }
  | { type: "OPEN_CUSTOMIZATION" }
  | { type: "CLOSE_CUSTOMIZATION" }
  | { type: "ROLL_SCENE_CONDITIONS"; conditions: SceneConditions }
  | { type: "SET_SIDE_HUSTLE"; jobId: string | null }
  | { type: "TICK_SIDE_HUSTLE" }
  | { type: "RESOLVE_SIDE_HUSTLE"; earned: number; currency: Currency; jobTitle: string; jobEmoji: string }
  | { type: "SET_CHAOS_LEVEL"; level: "mellow" | "standard" | "chaotic" }
  | { type: "TOGGLE_MUTED" }
  | { type: "OPEN_SETTINGS" }
  | { type: "CLOSE_SETTINGS" }
  | { type: "OPEN_GALLERY" }
  | { type: "CLOSE_GALLERY" }
  | { type: "TOGGLE_PHOTO_MODE" }
  | { type: "SET_PLAYER_TITLE"; title: string | null }
  | { type: "INCREMENT_COMBO" }
  | { type: "RESET_COMBO" }
  | { type: "PRESTIGE" };

// ─── Reducer ──────────────────────────────────────────────────────────────────

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_SCREEN":
      return { ...state, screen: action.screen };

    case "SET_ACTIVE_JOB": {
      const alreadySeen = state.seenInterviewFlavorJobIds.includes(action.job.id);
      return {
        ...state,
        activeJob: action.job,
        seenInterviewFlavorJobIds: alreadySeen
          ? state.seenInterviewFlavorJobIds
          : [...state.seenInterviewFlavorJobIds, action.job.id],
      };
    }

    case "SET_NARRATION":
      return {
        ...state,
        currentNarration: action.narration,
        currentOptions: action.options,
        currentIsEvent: action.isEvent ?? false,
      };

    case "TAKE_ACTION_START":
      return {
        ...state,
        loadingTurn: true,
        gmHistory: [
          ...state.gmHistory,
          { role: "user", content: action.userText },
        ],
      };

    case "TAKE_ACTION_SUCCESS": {
      const job = state.activeJob;
      if (!job) return { ...state, loadingTurn: false };

      const newShiftNumber = state.shiftNumber + 1;
      const newWallet = {
        ...state.wallet,
        [action.currency]: state.wallet[action.currency] + action.earned,
      };
      const newEnergy = Math.max(0, state.energy - action.energyCost);

      const ledgerEntry: LedgerEntry = {
        jobTitle: job.title,
        jobEmoji: job.emoji,
        action: "action_resolved",
        amount: action.earned,
        currency: action.currency,
        shiftNumber: newShiftNumber,
        timestamp: Date.now(),
      };

      const shiftLogEntry = {
        narration: action.narration,
        earned: action.earned,
        isEvent: state.currentIsEvent,
        shiftNumber: newShiftNumber,
      };

      return {
        ...state,
        loadingTurn: false,
        wallet: newWallet,
        energy: newEnergy,
        shiftNumber: newShiftNumber,
        ledger: [...state.ledger, ledgerEntry],
        shiftLog: [...state.shiftLog, shiftLogEntry],
        gmHistory: [
          ...state.gmHistory,
          { role: "assistant", content: action.narration },
        ],
      };
    }

    case "TAKE_ACTION_FAIL":
      return { ...state, loadingTurn: false, errorMessage: action.error };

    case "OPEN_SHOP":
      return { ...state, shopOpen: true };

    case "CLOSE_SHOP":
      return { ...state, shopOpen: false };

    case "OPEN_JOB_SHOP":
      return { ...state, jobShopOpen: true };

    case "CLOSE_JOB_SHOP":
      return { ...state, jobShopOpen: false };

    case "OPEN_SHIFT_LOG":
      return { ...state, shiftLogOpen: true };

    case "CLOSE_SHIFT_LOG":
      return { ...state, shiftLogOpen: false };

    case "BUY_ITEM": {
      const { item } = action;
      const balance = state.wallet[item.currency];
      if (balance < item.price) return state; // insufficient funds, no-op

      const newWallet = {
        ...state.wallet,
        [item.currency]: balance - item.price,
      };

      const existingIdx = state.inventory.findIndex((e) => e.itemId === item.id);
      let newInventory: InventoryEntry[];
      if (existingIdx >= 0) {
        newInventory = state.inventory.map((e, i) =>
          i === existingIdx ? { ...e, qty: e.qty + 1 } : e
        );
      } else {
        newInventory = [
          ...state.inventory,
          {
            itemId: item.id,
            name: item.name,
            emoji: item.emoji,
            qty: 1,
            currency: item.currency,
          },
        ];
      }

      return { ...state, wallet: newWallet, inventory: newInventory };
    }

    case "SWITCH_JOB": {
      const job = action.job;
      const ledgerEntry: LedgerEntry = {
        jobTitle: job.title,
        jobEmoji: job.emoji,
        action: "switched",
        timestamp: Date.now(),
      };
      return {
        ...state,
        activeJob: job,
        shiftNumber: 0,
        gmHistory: [],
        currentNarration: "",
        currentOptions: [],
        currentIsEvent: false,
        loadingTurn: false,
        errorMessage: null,
        consecutiveNegativeTurns: 0,
        // wallet, inventory, energy, ledger all preserved
        ledger: [...state.ledger, ledgerEntry],
      };
    }

    case "ADD_DISCOVERED_JOB": {
      const already = state.discoveredJobs.some((j) => j.id === action.job.id);
      if (already) return state;
      return { ...state, discoveredJobs: [...state.discoveredJobs, action.job] };
    }

    case "TICK_ENERGY":
      return { ...state, energy: Math.min(100, state.energy + 1) };

    case "DISMISS_ERROR":
      return { ...state, errorMessage: null };

    case "RESET_GAME":
      return createInitialState();

    case "ADD_GM_HISTORY":
      return { ...state, gmHistory: [...state.gmHistory, action.turn] };

    case "SET_LOADING_TURN":
      return { ...state, loadingTurn: action.loading };

    case "SET_ERROR":
      return { ...state, errorMessage: action.message };

    case "RESOLVE_TURN": {
      const job = state.activeJob;
      if (!job) return state;

      const newComboCount = action.earned > 0 ? state.comboCount + 1 : 0;
      const comboBonus = newComboCount >= 3 && action.earned > 0
        ? Math.round(action.earned * Math.min(0.5, (newComboCount - 2) * 0.1))
        : 0;
      const prestigeBonus = state.prestige && action.earned > 0
        ? Math.round(action.earned * state.prestige.earnedBonusPct / 100)
        : 0;
      const totalEarned = action.earned + comboBonus + prestigeBonus;

      const newWallet = {
        ...state.wallet,
        [action.currency]: Math.max(0, state.wallet[action.currency] + totalEarned),
      };
      const newEnergy = Math.max(5, state.energy - 4);
      const newShiftNumber = action.earned > 0 ? state.shiftNumber + 1 : state.shiftNumber;
      const newConsecutiveNegative = action.earned < 0
        ? state.consecutiveNegativeTurns + 1
        : 0;

      const ledgerEntry: LedgerEntry = {
        jobTitle: job.title,
        jobEmoji: job.emoji,
        action: "action_resolved",
        amount: action.earned,
        currency: action.currency,
        shiftNumber: newShiftNumber,
        timestamp: Date.now(),
      };

      const shiftLogEntry = {
        narration: action.narration,
        earned: action.earned,
        isEvent: action.isEvent,
        shiftNumber: newShiftNumber,
      };

      return {
        ...state,
        currentNarration: action.narration,
        currentOptions: action.options,
        currentIsEvent: action.isEvent,
        wallet: newWallet,
        energy: newEnergy,
        shiftNumber: newShiftNumber,
        consecutiveNegativeTurns: newConsecutiveNegative,
        comboCount: newComboCount,
        ledger: action.earned > 0 ? [...state.ledger, ledgerEntry] : state.ledger,
        shiftLog: [...state.shiftLog, shiftLogEntry],
      };
    }

    case "UNLOCK_ACHIEVEMENT": {
      const alreadyUnlocked = state.achievementsUnlocked.some((a) => a.id === action.id);
      if (alreadyUnlocked) return state;
      return {
        ...state,
        achievementsUnlocked: [
          ...state.achievementsUnlocked,
          { id: action.id, unlockedAt: action.timestamp, shiftNumber: action.shiftNumber },
        ],
      };
    }

    case "UPDATE_STREAK":
      return {
        ...state,
        streak: { count: action.count, lastPlayedDate: action.lastPlayedDate },
      };

    case "ADD_REWARD_ITEM": {
      const existingIdx = state.rewardItems.findIndex((e) => e.itemId === action.item.itemId);
      let newRewardItems: InventoryEntry[];
      if (existingIdx >= 0) {
        newRewardItems = state.rewardItems.map((e, i) =>
          i === existingIdx ? { ...e, qty: e.qty + action.item.qty } : e
        );
      } else {
        newRewardItems = [...state.rewardItems, action.item];
      }
      return { ...state, rewardItems: newRewardItems };
    }

    case "UPDATE_NPC_RELATIONSHIPS": {
      const updated = { ...state.npcRelationships };
      for (const u of action.updates) {
        const key = u.name.toLowerCase().replace(/\s+/g, "_");
        const existing = updated[key];
        if (existing) {
          updated[key] = {
            ...existing,
            value: Math.max(0, Math.min(100, existing.value + u.delta)),
            lastSeenShift: action.shiftNumber,
          };
        } else {
          updated[key] = {
            name: u.name,
            value: Math.max(0, Math.min(100, 50 + u.delta)),
            firstSeenShift: action.shiftNumber,
            lastSeenShift: action.shiftNumber,
          };
        }
      }
      return { ...state, npcRelationships: updated };
    }

    case "FIRE_FROM_JOB": {
      return {
        ...state,
        activeJob: null,
        screen: "pick",
        firedJobs: {
          ...state.firedJobs,
          [action.jobId]: Date.now() + 10 * 60 * 1000,
        },
        consecutiveNegativeTurns: 0,
      };
    }

    case "OPEN_ACHIEVEMENTS":
      return { ...state, achievementsOpen: true };

    case "CLOSE_ACHIEVEMENTS":
      return { ...state, achievementsOpen: false };

    case "OPEN_REGULARS":
      return { ...state, regularsOpen: true };

    case "CLOSE_REGULARS":
      return { ...state, regularsOpen: false };

    case "SET_ACTIVE_COMPANION":
      return { ...state, activeCompanionId: action.companionId };

    case "UPDATE_APPEARANCE":
      return { ...state, appearance: { ...state.appearance, ...action.appearance } };

    case "OPEN_CUSTOMIZATION":
      return { ...state, customizationOpen: true };

    case "CLOSE_CUSTOMIZATION":
      return { ...state, customizationOpen: false };

    case "ROLL_SCENE_CONDITIONS":
      return { ...state, sceneConditions: action.conditions };

    case "SET_SIDE_HUSTLE":
      return { ...state, activeSideHustleJobId: action.jobId };

    case "TICK_SIDE_HUSTLE":
      return { ...state, turnsSinceLastSideHustleTick: state.turnsSinceLastSideHustleTick + 1 };

    case "RESOLVE_SIDE_HUSTLE": {
      const newWallet = {
        ...state.wallet,
        [action.currency]: state.wallet[action.currency] + action.earned,
      };
      const sideHustleLedger: LedgerEntry = {
        jobTitle: action.jobTitle,
        jobEmoji: action.jobEmoji,
        action: "action_resolved",
        amount: action.earned,
        currency: action.currency,
        shiftNumber: state.shiftNumber,
        timestamp: Date.now(),
      };
      return {
        ...state,
        wallet: newWallet,
        ledger: [...state.ledger, sideHustleLedger],
        turnsSinceLastSideHustleTick: 0,
      };
    }

    case "SET_CHAOS_LEVEL":
      return { ...state, chaosLevel: action.level };

    case "TOGGLE_MUTED":
      return { ...state, muted: !state.muted };

    case "OPEN_SETTINGS":
      return { ...state, settingsOpen: true };

    case "CLOSE_SETTINGS":
      return { ...state, settingsOpen: false };

    case "OPEN_GALLERY":
      return { ...state, galleryOpen: true };

    case "CLOSE_GALLERY":
      return { ...state, galleryOpen: false };

    case "TOGGLE_PHOTO_MODE":
      return { ...state, photoModeOpen: !state.photoModeOpen };

    case "SET_PLAYER_TITLE":
      return { ...state, selectedTitle: action.title };

    case "INCREMENT_COMBO":
      return { ...state, comboCount: state.comboCount + 1 };

    case "RESET_COMBO":
      return { ...state, comboCount: 0 };

    case "PRESTIGE": {
      const nextLevel = (state.prestige?.level ?? 0) + 1;
      const fresh = createInitialState();
      return {
        ...fresh,
        achievementsUnlocked: state.achievementsUnlocked,
        streak: state.streak,
        npcRelationships: state.npcRelationships,
        appearance: state.appearance,
        activeCompanionId: state.activeCompanionId,
        chaosLevel: state.chaosLevel,
        muted: state.muted,
        selectedTitle: state.selectedTitle,
        seenInterviewFlavorJobIds: state.seenInterviewFlavorJobIds,
        prestige: { level: nextLevel, earnedBonusPct: nextLevel * 10 },
      };
    }

    default:
      return state;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getJobShiftCount(ledger: LedgerEntry[], jobTitle: string): number {
  return ledger.filter(e => e.action === "action_resolved" && e.jobTitle === jobTitle).length;
}
