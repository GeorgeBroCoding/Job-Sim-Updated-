import { ACHIEVEMENTS } from "../game/achievements";
import type { GameAction, GameState } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  onShareCard?: () => void;
}

export default function AchievementsModal({ state, dispatch, onShareCard }: Props) {
  const { achievementsUnlocked, selectedTitle } = state;
  const unlockedIds = new Set(achievementsUnlocked.map((a) => a.id));

  const unlocked = ACHIEVEMENTS.filter((a) => unlockedIds.has(a.id));
  const locked = ACHIEVEMENTS.filter((a) => !unlockedIds.has(a.id));
  const titledUnlocked = unlocked.filter((a) => a.grantsTitle);

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_ACHIEVEMENTS" })}>
      <div className="modal achievements-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">🏆 Achievements</h2>
          <button
            className="btn btn-icon"
            onClick={() => dispatch({ type: "CLOSE_ACHIEVEMENTS" })}
            aria-label="Close achievements"
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <p className="achievements-progress" style={{ margin: 0 }}>
            {unlocked.length} / {ACHIEVEMENTS.length} unlocked
          </p>
          {onShareCard && (
            <button className="btn btn-secondary" onClick={onShareCard} style={{ fontSize: 12 }}>
              📤 Share Career Card
            </button>
          )}
        </div>

        {titledUnlocked.length > 0 && (
          <div className="achievements-title-section">
            <div className="achievements-title-label">Player Title</div>
            <div className="achievements-title-row">
              <button
                className={`achievements-title-btn${selectedTitle === null ? " achievements-title-btn--active" : ""}`}
                onClick={() => dispatch({ type: "SET_PLAYER_TITLE", title: null })}
              >
                None
              </button>
              {titledUnlocked.map((a) => (
                <button
                  key={a.id}
                  className={`achievements-title-btn${selectedTitle === a.grantsTitle ? " achievements-title-btn--active" : ""}`}
                  onClick={() => dispatch({ type: "SET_PLAYER_TITLE", title: a.grantsTitle! })}
                >
                  {a.emoji} {a.grantsTitle}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="achievements-list">
          {unlocked.length > 0 && (
            <>
              <div className="achievements-section-header">Unlocked</div>
              {unlocked.map((a) => {
                const entry = achievementsUnlocked.find((u) => u.id === a.id);
                return (
                  <div key={a.id} className="achievement-item achievement-item--unlocked">
                    <span className="achievement-item-emoji">{a.emoji}</span>
                    <div className="achievement-item-info">
                      <div className="achievement-item-title">{a.title}</div>
                      <div className="achievement-item-desc">{a.desc}</div>
                      {entry && (
                        <div className="achievement-item-meta">
                          Shift #{entry.shiftNumber}
                        </div>
                      )}
                    </div>
                    <span className="achievement-item-check">✓</span>
                  </div>
                );
              })}
            </>
          )}

          {locked.length > 0 && (
            <>
              <div className="achievements-section-header">Locked</div>
              {locked.map((a) => (
                <div key={a.id} className="achievement-item achievement-item--locked">
                  <span className="achievement-item-emoji achievement-item-emoji--locked">🔒</span>
                  <div className="achievement-item-info">
                    <div className="achievement-item-title achievement-item-title--locked">{a.title}</div>
                    <div className="achievement-item-desc">{a.desc}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
