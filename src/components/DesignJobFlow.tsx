import { useState } from "react";
import type { Job, Tier } from "../game/state";
import { TIERS, TIER_ORDER } from "../game/constants";
import { callForge } from "../game/api";

interface Props {
  onComplete: (job: Job) => void;
  onCancel: () => void;
}

type SetPiecePlaced = "counter"|"table"|"npc"|"door"|"window"|"terrain"|"crate"|"rock"|"light"|"creature";

const EMOJIS = ["☕","🍳","🔧","⚡","🔥","🏥","💻","🚀","🌍","🏛️","🐉","🧙","💀","🎭","🎪","🦊","🌊","🏔️","⚗️","🎯","🔮","💎","⚔️","🛡️","🎸","🌿","🦅","🏺","🎩","🌙"];
const PREFIXES = ["Shadow","Storm","Golden","Ancient","Neon","Frost","Chaos","Silent","Arcane","Void","Crimson","Iron","Crystal","Phantom","Thunder"];
const ROLES = ["Smith","Keeper","Runner","Warden","Broker","Knight","Scholar","Healer","Hunter","Weaver","Seeker","Guard","Sage","Pilot","Chief"];
const VIBES = ["cozy","chaotic","prestigious","eerie","whimsical","high-stakes"];
const CHALLENGES = ["time pressure","physical danger","social pressure","creative pressure","moral dilemma"];
const QUIRKS = ["recurring troublemaker","unreliable equipment","surprise inspections","a rival","superstition"];
const PIECES: { kind: SetPiecePlaced; label: string }[] = [
  { kind: "counter", label: "Counter" }, { kind: "table", label: "Table" },
  { kind: "npc", label: "NPC" }, { kind: "door", label: "Door" },
  { kind: "window", label: "Window" }, { kind: "terrain", label: "Terrain" },
  { kind: "crate", label: "Crate" }, { kind: "rock", label: "Rock" },
  { kind: "light", label: "Light" }, { kind: "creature", label: "Creature" },
];

const TIER_RATE: Record<Tier, number> = { starter:14, skilled:35, pro:65, elite:300, legend:500, mythic:1000 };

export default function DesignJobFlow({ onComplete, onCancel }: Props) {
  const [step, setStep] = useState(1);
  const [emoji, setEmoji] = useState("");
  const [prefix, setPrefix] = useState("");
  const [role, setRole] = useState("");
  const [tier, setTier] = useState<Tier>("starter");
  const [sceneType, setSceneType] = useState<"indoor"|"outdoor">("indoor");
  const [pieces, setPieces] = useState<SetPiecePlaced[]>([]);
  const [vibe, setVibe] = useState("");
  const [challenge, setChallenge] = useState("");
  const [quirk, setQuirk] = useState("");
  const [forging, setForging] = useState(false);
  const [error, setError] = useState<string|null>(null);

  const togglePiece = (kind: SetPiecePlaced) => {
    setPieces(p => p.includes(kind) ? p.filter(k => k !== kind) : p.length < 5 ? [...p, kind] : p);
  };

  const next = () => setStep(s => s + 1);
  const back = () => { setStep(s => s - 1); setError(null); };

  const handleCreate = async () => {
    setForging(true);
    setError(null);
    try {
      const concept = `Custom: ${emoji} ${prefix} ${role} (${tier} tier), ${sceneType}, vibe: ${vibe}, challenge: ${challenge}, quirk: ${quirk}, set pieces: ${pieces.join(", ")}`;
      const forgeResult = await callForge(concept);
      const finalJob: Job = {
        ...forgeResult,
        title: `${prefix} ${role}`,
        emoji,
        tier,
        setPieces: [sceneType, ...pieces],
        rate: TIER_RATE[tier],
        currency: tier === "mythic" ? "gold" : "dollars",
        id: `designed_${Date.now()}`,
        forged: true,
        musicMood: tier === "mythic" ? "whimsical" : tier === "pro" || tier === "elite" || tier === "legend" ? "tense" : "cozy",
      };
      onComplete(finalJob);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Design failed. Try again.");
      setForging(false);
    }
  };

  const stepLabel = `Step ${step} of 6`;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal design-flow-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">🎨 Design a Job</h2>
          <button className="btn btn-icon" onClick={onCancel}>✕</button>
        </div>
        <div className="design-step-header">{stepLabel}</div>

        {step === 1 && (
          <>
            <p style={{ color:"#aaa", fontSize:13 }}>Pick an emoji for your job:</p>
            <div className="emoji-grid">
              {EMOJIS.map(e => (
                <button key={e} className={`emoji-tile${emoji===e?" selected":""}`} onClick={() => setEmoji(e)}>{e}</button>
              ))}
            </div>
            <button className="btn btn-primary" disabled={!emoji} onClick={next}>Next →</button>
          </>
        )}

        {step === 2 && (
          <>
            {emoji && prefix && role && <div style={{fontSize:22, marginBottom:8}}>{emoji} {prefix} {role}</div>}
            <p style={{ color:"#aaa", fontSize:13 }}>Pick a prefix and a role name:</p>
            <div className="word-grid">
              <div>
                <div style={{fontSize:11,color:"#888",marginBottom:4}}>Prefix</div>
                {PREFIXES.map(p => (
                  <button key={p} className={`word-tile${prefix===p?" selected":""}`} onClick={() => setPrefix(p)}>{p}</button>
                ))}
              </div>
              <div>
                <div style={{fontSize:11,color:"#888",marginBottom:4}}>Role</div>
                {ROLES.map(r => (
                  <button key={r} className={`word-tile${role===r?" selected":""}`} onClick={() => setRole(r)}>{r}</button>
                ))}
              </div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-secondary" onClick={back}>← Back</button>
              <button className="btn btn-primary" disabled={!prefix||!role} onClick={next}>Next →</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p style={{ color:"#aaa", fontSize:13 }}>Select a tier:</p>
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
              {TIER_ORDER.map(t => (
                <button key={t} className={`btn${tier===t?" btn-active":""}`}
                  style={{ borderLeft: `4px solid ${TIERS[t].accent}`, textAlign:"left", paddingLeft:12 }}
                  onClick={() => setTier(t)}>
                  <strong>{TIERS[t].label}</strong>
                  {TIERS[t].req > 0 && <span style={{color:"#888",fontSize:12,marginLeft:8}}>(${TIERS[t].req.toLocaleString()} earned)</span>}
                </button>
              ))}
            </div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-secondary" onClick={back}>← Back</button>
              <button className="btn btn-primary" onClick={next}>Next →</button>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <p style={{ color:"#aaa", fontSize:13 }}>Scene type, then pick 3–5 set pieces:</p>
            <div style={{display:"flex",gap:8,marginBottom:12}}>
              <button className={`btn${sceneType==="indoor"?" btn-active":""}`} onClick={() => setSceneType("indoor")}>🏠 Indoor</button>
              <button className={`btn${sceneType==="outdoor"?" btn-active":""}`} onClick={() => setSceneType("outdoor")}>🌿 Outdoor</button>
            </div>
            <div className="piece-grid">
              {PIECES.map(({ kind, label }) => (
                <button key={kind} className={`piece-tile${pieces.includes(kind)?" selected":""}`} onClick={() => togglePiece(kind)}>
                  <strong>{label}</strong>
                </button>
              ))}
            </div>
            <div style={{fontSize:12,color:"#888",marginBottom:8}}>Selected: {pieces.length}/5</div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-secondary" onClick={back}>← Back</button>
              <button className="btn btn-primary" disabled={pieces.length < 3} onClick={next}>Next →</button>
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <p style={{ color:"#aaa", fontSize:13 }}>Pick one from each category:</p>
            <div className="flavor-row">
              <div className="flavor-label">Vibe</div>
              <div className="flavor-options">
                {VIBES.map(v => <button key={v} className={`flavor-tile${vibe===v?" selected":""}`} onClick={() => setVibe(v)}>{v}</button>)}
              </div>
            </div>
            <div className="flavor-row">
              <div className="flavor-label">Challenge</div>
              <div className="flavor-options">
                {CHALLENGES.map(c => <button key={c} className={`flavor-tile${challenge===c?" selected":""}`} onClick={() => setChallenge(c)}>{c}</button>)}
              </div>
            </div>
            <div className="flavor-row">
              <div className="flavor-label">Quirk</div>
              <div className="flavor-options">
                {QUIRKS.map(q => <button key={q} className={`flavor-tile${quirk===q?" selected":""}`} onClick={() => setQuirk(q)}>{q}</button>)}
              </div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-secondary" onClick={back}>← Back</button>
              <button className="btn btn-primary" disabled={!vibe||!challenge||!quirk} onClick={next}>Next →</button>
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <div className="design-summary">
              <div className="design-preview-title">{emoji} {prefix} {role}</div>
              <div style={{fontSize:13,color:"#aaa"}}>
                <div>Tier: {TIERS[tier].label}</div>
                <div>Scene: {sceneType} — {pieces.join(", ")}</div>
                <div>Vibe: {vibe} · Challenge: {challenge}</div>
                <div>Quirk: {quirk}</div>
              </div>
            </div>
            {error && <div style={{color:"#f44336",fontSize:13,marginBottom:8}}>{error}</div>}
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-secondary" onClick={back} disabled={forging}>← Back</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={forging}>
                {forging ? "Designing…" : "✨ Create This Job"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
