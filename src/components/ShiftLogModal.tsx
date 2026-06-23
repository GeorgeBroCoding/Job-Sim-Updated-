import type { GameAction, GameState } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export default function ShiftLogModal({ state, dispatch }: Props) {
  const { shiftLog, activeJob } = state;

  // Reverse order — newest first
  const entries = [...shiftLog].reverse();

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_SHIFT_LOG" })}>
      <div className="modal shift-log-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">📋 Shift Log</h2>
          <button
            className="btn btn-icon"
            onClick={() => dispatch({ type: "CLOSE_SHIFT_LOG" })}
            aria-label="Close shift log"
          >
            ✕
          </button>
        </div>

        <div className="shift-log-list">
          {entries.length === 0 ? (
            <div className="shift-log-empty">
              <p>No shifts completed yet.</p>
              <p className="shift-log-empty-hint">Complete actions on the job to see your log here.</p>
            </div>
          ) : (
            entries.map((entry, i) => (
              <div key={i} className={`shift-log-entry ${entry.isEvent ? "shift-log-entry--event" : ""}`}>
                <div className="shift-log-entry-header">
                  <span className="shift-log-shift">
                    {activeJob?.emoji ?? "💼"} Shift #{entry.shiftNumber}
                  </span>
                  {entry.earned > 0 && (
                    <span className="shift-log-earned">
                      +{entry.earned} {activeJob?.currency === "gold" ? "gold" : "dollars"}
                    </span>
                  )}
                  {entry.isEvent && (
                    <span className="shift-log-event-badge">⚡ Event</span>
                  )}
                </div>
                <p className="shift-log-narration">{entry.narration}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
