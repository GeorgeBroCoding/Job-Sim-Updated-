import { ACHIEVEMENTS } from "../game/achievements";
import type { GameAction, GameState } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const PEDESTAL_COLORS = ["#c0a020", "#9090a0", "#b87030"];

export default function TrophyGallery({ state, dispatch }: Props) {
  const { achievementsUnlocked, selectedTitle } = state;
  const unlockedIds = new Set(achievementsUnlocked.map((a) => a.id));
  const unlocked = ACHIEVEMENTS.filter((a) => unlockedIds.has(a.id));
  const titledAchievements = ACHIEVEMENTS.filter((a) => a.grantsTitle && unlockedIds.has(a.id));

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_GALLERY" })}>
      <div className="modal gallery-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">🏛️ Trophy Gallery</h2>
          <button className="btn btn-icon" onClick={() => dispatch({ type: "CLOSE_GALLERY" })}>✕</button>
        </div>

        {titledAchievements.length > 0 && (
          <div className="gallery-title-section">
            <div className="gallery-section-label">Player Title</div>
            <div className="gallery-title-row">
              <button
                className={`gallery-title-btn${selectedTitle === null ? " gallery-title-btn--active" : ""}`}
                onClick={() => dispatch({ type: "SET_PLAYER_TITLE", title: null })}
              >
                None
              </button>
              {titledAchievements.map((a) => (
                <button
                  key={a.id}
                  className={`gallery-title-btn${selectedTitle === a.grantsTitle ? " gallery-title-btn--active" : ""}`}
                  onClick={() => dispatch({ type: "SET_PLAYER_TITLE", title: a.grantsTitle! })}
                >
                  {a.emoji} {a.grantsTitle}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="gallery-count">
          {unlocked.length} / {ACHIEVEMENTS.length} trophies
        </div>

        {unlocked.length === 0 ? (
          <div className="gallery-empty">
            <div className="gallery-empty-icon">🏛️</div>
            <p>Your gallery is empty. Complete achievements to earn trophies!</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {unlocked.map((a, i) => (
              <div key={a.id} className="gallery-trophy">
                <div
                  className="gallery-trophy-pedestal"
                  style={{ borderColor: PEDESTAL_COLORS[i % PEDESTAL_COLORS.length] }}
                >
                  <span className="gallery-trophy-emoji">{a.emoji}</span>
                </div>
                <div className="gallery-trophy-name">{a.title}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
