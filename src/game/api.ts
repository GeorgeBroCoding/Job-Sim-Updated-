import type { Job, Currency, GMTurn } from './state';
import { isValidMiniGameSpec, type MiniGameSpec } from './miniGames';

// ── Error types ───────────────────────────────────────────────────────────────

export class GameMasterParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GameMasterParseError';
  }
}

// ── Response types ────────────────────────────────────────────────────────────

export interface GMResponse {
  narration: string;
  options: string[];
  earned: number;
  currency: Currency;
  isEvent: boolean;
  reflexCheck: boolean;
  npcUpdates: { name: string; delta: number }[];
  miniGame?: MiniGameSpec;
  fired?: boolean;
}

// ── Helper: strip JSON code fences ───────────────────────────────────────────

function stripFences(text: string): string {
  return text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

// ── callGameMaster ────────────────────────────────────────────────────────────

export async function callGameMaster(
  job: Job,
  ownedItemNames: string[],
  energy: number,
  history: GMTurn[],
  chaosLevel: "mellow" | "standard" | "chaotic" = "standard",
  comboCount: number = 0
): Promise<GMResponse> {
  const chaosNote =
    chaosLevel === "mellow"
      ? "Tone: grounded, realistic, mildly comedic. Keep events plausible."
      : chaosLevel === "chaotic"
      ? "Tone: wildly absurd, surreal, anything-goes. Escalate every complication to bizarre extremes."
      : "Tone: balanced — grounded realism with comic moments and genuine stakes.";
  const comboNote =
    comboCount >= 5
      ? `The player is on a ${comboCount}-turn HOT STREAK! Reward their momentum with exceptional results.`
      : comboCount >= 3
      ? `The player is on a ${comboCount}-turn combo streak! Acknowledge their momentum.`
      : "";

  const systemPrompt = `You are the Game Master for "Job Sim," a first-person 3D career simulation. The player works as a ${job.title}.

Setting: ${job.setting}
Core skills this job demands: ${job.skills.join('; ')}
Workplace quirks: ${job.quirks}
Currency: ${job.currency}
Player's current energy: ${energy}/100
Player's owned items: ${ownedItemNames.join(', ') || 'none yet'}
${chaosNote}
${comboNote}

Respond with STRICT JSON ONLY, no markdown fences, no commentary, matching exactly:
{
  "narration": string,
  "options": ["string","string","string"],
  "earned": number,
  "currency": "dollars",
  "isEvent": false,
  "reflexCheck": false,
  "npcUpdates": []
}

Rules:
- narration is 3 to 6 sentences of vivid, sensory prose. It must never contain lettered, numbered, or bulleted choices.
- options is an array of exactly 3 to 5 short tappable action labels, 4 to 8 words each.
- earned is calibrated to a base rate of ${job.rate} ${job.currency}/hr scaled to a few hours. On the very first turn earned must be exactly 0.
- Reference recurring characters and let small details compound across turns.
- Roughly every 3-4 turns, introduce a complication specific to this job.
- Roughly once every 5-7 turns (never on the first turn), set "isEvent": true and raise the stakes.
- Roughly 1 in 8 turns, set "reflexCheck": true for a snap-decision moment.
- When a named NPC's opinion shifts, include them in npcUpdates with delta -15 to +15.
- Match tone to genre: real-world jobs feel grounded and funny; mythic jobs feel vivid and mythic.
- Never break character. Never mention being an AI.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1200,
      system: systemPrompt,
      messages: history.map((t) => ({ role: t.role, content: t.content })),
    }),
  });

  if (!response.ok) {
    throw new GameMasterParseError(`API error ${response.status}: ${await response.text()}`);
  }

  const raw = await response.json();
  const rawText: string = raw?.content?.[0]?.text ?? '';
  const cleaned = stripFences(rawText);

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new GameMasterParseError(`Failed to parse GM response as JSON: ${cleaned.slice(0, 200)}`);
  }

  // Validate narration
  if (typeof parsed.narration !== 'string' || parsed.narration.trim() === '') {
    throw new GameMasterParseError('GM response missing narration');
  }

  // Validate options
  if (!Array.isArray(parsed.options)) {
    throw new GameMasterParseError('GM response options is not an array');
  }
  let options = (parsed.options as unknown[]).filter((o) => typeof o === 'string') as string[];
  if (options.length <= 1) {
    throw new GameMasterParseError(`GM response has too few options: ${options.length}`);
  }
  if (options.length > 5) {
    options = options.slice(0, 5);
  }

  // Validate earned
  let earned = typeof parsed.earned === 'number' ? parsed.earned : 0;
  if (!isFinite(earned)) earned = 0;

  // Currency: use job.currency as override
  const currency: Currency = job.currency;

  // Boolean flags
  const isEvent = typeof parsed.isEvent === 'boolean' ? parsed.isEvent : false;
  const reflexCheck = typeof parsed.reflexCheck === 'boolean' ? parsed.reflexCheck : false;

  // npcUpdates
  const npcUpdates: { name: string; delta: number }[] = [];
  if (Array.isArray(parsed.npcUpdates)) {
    for (const entry of parsed.npcUpdates as unknown[]) {
      if (
        entry !== null &&
        typeof entry === 'object' &&
        typeof (entry as Record<string, unknown>).name === 'string' &&
        typeof (entry as Record<string, unknown>).delta === 'number'
      ) {
        npcUpdates.push({
          name: (entry as Record<string, unknown>).name as string,
          delta: (entry as Record<string, unknown>).delta as number,
        });
      }
    }
  }

  // miniGame (optional)
  const miniGame: MiniGameSpec | undefined =
    isValidMiniGameSpec(parsed.miniGame) ? parsed.miniGame : undefined;

  // fired (optional)
  const fired: boolean = typeof parsed.fired === 'boolean' ? parsed.fired : false;

  return {
    narration: parsed.narration.trim(),
    options,
    earned,
    currency,
    isEvent,
    reflexCheck,
    npcUpdates,
    miniGame,
    fired,
  };
}

// ── callForge ─────────────────────────────────────────────────────────────────

const TIER_RATE_DEFAULTS: Record<string, number> = {
  starter: 14,
  skilled: 35,
  pro: 65,
  elite: 300,
  legend: 500,
  mythic: 1000,
};

const VALID_TIERS = new Set(['starter', 'skilled', 'pro', 'elite', 'legend', 'mythic']);
const VALID_PIECE_KINDS = new Set([
  'counter', 'table', 'npc', 'door', 'window', 'terrain', 'crate', 'rock', 'light', 'creature',
]);

export async function callForge(concept: string): Promise<Job> {
  const systemPrompt = `You invent jobs for a career simulation game called Job Sim. Given a short job concept, output ONE job profile as strict JSON and nothing else.

Schema:
{
  "title": string,
  "emoji": string,
  "tier": "starter"|"skilled"|"pro"|"elite"|"legend"|"mythic",
  "rate": number,
  "currency": "dollars"|"gold",
  "desc": string,
  "setting": string,
  "skills": [string, string, string],
  "quirks": string,
  "setPieces": ["indoor"|"outdoor", ...3-5 more from: counter,table,npc,door,window,terrain,crate,rock,light,creature],
  "musicMood": "cozy"|"tense"|"whimsical",
  "interviewFlavor": string
}`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1200,
      system: systemPrompt,
      messages: [{ role: 'user', content: concept }],
    }),
  });

  if (!response.ok) {
    throw new GameMasterParseError(`Forge API error ${response.status}: ${await response.text()}`);
  }

  const raw = await response.json();
  const rawText: string = raw?.content?.[0]?.text ?? '';
  const cleaned = stripFences(rawText);

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new GameMasterParseError(`Failed to parse Forge response as JSON: ${cleaned.slice(0, 200)}`);
  }

  // tier
  const tier = VALID_TIERS.has(String(parsed.tier)) ? (parsed.tier as Job['tier']) : 'starter';

  // rate
  let rate = typeof parsed.rate === 'number' && isFinite(parsed.rate) && parsed.rate > 0
    ? parsed.rate
    : TIER_RATE_DEFAULTS[tier];

  // Ensure rate is positive
  if (rate <= 0) rate = TIER_RATE_DEFAULTS[tier];

  // currency
  let currency: Currency;
  if (tier === 'mythic') {
    currency = 'gold';
  } else if (parsed.currency === 'dollars' || parsed.currency === 'gold') {
    currency = parsed.currency;
  } else {
    currency = 'dollars';
  }

  // setPieces: must have exactly one of indoor/outdoor, plus 3-5 others
  let rawPieces = Array.isArray(parsed.setPieces) ? (parsed.setPieces as unknown[]) : [];
  const hasIndoor = rawPieces.includes('indoor');
  const hasOutdoor = rawPieces.includes('outdoor');

  let envFlag: 'indoor' | 'outdoor';
  if (hasIndoor && !hasOutdoor) {
    envFlag = 'indoor';
  } else if (hasOutdoor && !hasIndoor) {
    envFlag = 'outdoor';
  } else {
    // Both or neither — default indoor
    envFlag = 'indoor';
  }

  const extraPieces = rawPieces
    .filter((p): p is string => typeof p === 'string' && VALID_PIECE_KINDS.has(p))
    .slice(0, 5);

  const setPieces: Job['setPieces'] = [envFlag, ...(extraPieces as Job['setPieces'])];

  // musicMood
  const validMoods = new Set(['cozy', 'tense', 'whimsical']);
  let musicMood: Job['musicMood'];
  if (validMoods.has(String(parsed.musicMood))) {
    musicMood = parsed.musicMood as Job['musicMood'];
  } else {
    // tier-based default
    if (tier === 'mythic') musicMood = 'whimsical';
    else if (tier === 'starter' || tier === 'skilled') musicMood = 'cozy';
    else musicMood = 'tense';
  }

  // skills: ensure array of strings
  let skills: string[] = [];
  if (Array.isArray(parsed.skills)) {
    skills = (parsed.skills as unknown[]).filter((s) => typeof s === 'string') as string[];
  }
  if (skills.length < 3) {
    while (skills.length < 3) skills.push('general competence');
  }

  const job: Job = {
    id: 'forged_' + Date.now(),
    title: typeof parsed.title === 'string' ? parsed.title : 'Unknown Job',
    emoji: typeof parsed.emoji === 'string' ? parsed.emoji : '❓',
    tier,
    rate,
    currency,
    desc: typeof parsed.desc === 'string' ? parsed.desc : '',
    setting: typeof parsed.setting === 'string' ? parsed.setting : '',
    skills,
    quirks: typeof parsed.quirks === 'string' ? parsed.quirks : '',
    setPieces,
    forged: true,
    musicMood,
    interviewFlavor: typeof parsed.interviewFlavor === 'string' ? parsed.interviewFlavor : undefined,
  };

  return job;
}
