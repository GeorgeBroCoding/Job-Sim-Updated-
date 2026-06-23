import { setMuted } from "../game/audio";
import type { GameAction, GameState } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export default function SettingsPanel({ state, dispatch }: Props) {
  const { muted, chaosLevel, prestige } = state;
  const prestigeLevel = prestige?.level ?? 0;
  const totalDollars = state.ledger
    .filter((e) => e.action === "action_resolved" && e.currency === "dollars" && (e.amount ?? 0) > 0)
    .reduce((s, e) => s + (e.amount ?? 0), 0);
  const canPrestige = totalDollars >= 10000 || state.wallet.gold >= 500;

  const handleToggleMuted = () => {
    const next = !muted;
    setMuted(next);
    dispatch({ type: "TOGGLE_MUTED" });
  };

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_SETTINGS" })}>
      <div className="modal settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">⚙️ Settings</h2>
          <button className="btn btn-icon" onClick={() => dispatch({ type: "CLOSE_SETTINGS" })}>✕</button>
        </div>

        <div className="settings-section">
          <div className="settings-label">Sound</div>
          <button
            className={`btn settings-toggle${muted ? "" : " btn-active"}`}
            onClick={handleToggleMuted}
          >
            {muted ? "🔇 Muted" : "🔊 Sound On"}
          </button>
        </div>

        <div className="settings-section">
          <div className="settings-label">Chaos Level</div>
          <p className="settings-hint">Controls how unhinged the Game Master gets.</p>
          <div className="settings-chaos-row">
            {(["mellow", "standard", "chaotic"] as const).map((level) => (
              <button
                key={level}
                className={`btn settings-chaos-btn${chaosLevel === level ? " btn-active" : ""}`}
                onClick={() => dispatch({ type: "SET_CHAOS_LEVEL", level })}
              >
                {level === "mellow" ? "😌 Mellow" : level === "standard" ? "😄 Standard" : "🤪 Chaotic"}
              </button>
            ))}
          </div>
        </div>

        {prestigeLevel > 0 && (
          <div className="settings-section">
            <div className="settings-label">Prestige</div>
            <div className="prestige-badge">
              {"⭐".repeat(Math.min(prestigeLevel, 5))} Level {prestigeLevel} — +{prestige!.earnedBonusPct}% bonus
            </div>
          </div>
        )}

        {canPrestige && (
          <div className="settings-section">
            <div className="settings-label">Prestige Run</div>
            <p className="settings-hint">
              Reset progress and earn a permanent +10% earnings bonus. Your achievements, streak, and appearance carry over.
            </p>
            <button
              className="btn btn-prestige"
              onClick={() => {
                dispatch({ type: "PRESTIGE" });
                dispatch({ type: "CLOSE_SETTINGS" });
                dispatch({ type: "SET_SCREEN", screen: "pick" });
              }}
            >
              ⭐ Prestige to Level {prestigeLevel + 1}
            </button>
          </div>
        )}

        <div className="settings-section">
          <div className="settings-label">Photo Mode</div>
          <p className="settings-hint">Hide all UI to capture a clean screenshot.</p>
          <button
            className="btn"
            onClick={() => {
              dispatch({ type: "TOGGLE_PHOTO_MODE" });
              dispatch({ type: "CLOSE_SETTINGS" });
            }}
          >
            📷 Toggle Photo Mode
          </button>
        </div>
      </div>
    </div>
  );
}
