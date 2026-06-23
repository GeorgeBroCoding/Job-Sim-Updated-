import type { GameAction, GameState, NPCRelationship } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

function moodColor(value: number) {
  if (value >= 70) return "#4caf50";
  if (value >= 30) return "#ff9800";
  return "#f44336";
}

function NPCCard({ npc }: { npc: NPCRelationship }) {
  const color = moodColor(npc.value);
  return (
    <div className="npc-card">
      <div className="npc-avatar" style={{ background: color }}>
        {npc.name.charAt(0).toUpperCase()}
      </div>
      <div className="npc-info">
        <div className="npc-name">{npc.name}</div>
        <div className="npc-bar-track">
          <div className="npc-bar-fill" style={{ width: `${npc.value}%`, background: color }} />
        </div>
        <div className="npc-value" style={{ color }}>
          {npc.value < 30 ? "Unhappy" : npc.value < 70 ? "Neutral" : "Friendly"}
        </div>
      </div>
    </div>
  );
}

export default function RegularsPanel({ state, dispatch }: Props) {
  const npcs = Object.values(state.npcRelationships);
  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_REGULARS" })}>
      <div className="modal regulars-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">👥 Regulars</h2>
          <button className="btn btn-icon" onClick={() => dispatch({ type: "CLOSE_REGULARS" })}>✕</button>
        </div>
        {npcs.length === 0 ? (
          <p className="regulars-empty">No one's introduced themselves yet. Keep working!</p>
        ) : (
          <div className="regulars-list">
            {npcs.map((npc) => <NPCCard key={npc.name} npc={npc} />)}
          </div>
        )}
      </div>
    </div>
  );
}
