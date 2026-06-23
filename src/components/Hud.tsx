import { formatMoney } from "../game/constants";
import type { GameAction, GameState } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  onEmote: () => void;
}

export default function Hud({ state, dispatch, onEmote }: Props) {
  const { activeJob, shiftNumber, wallet, energy, streak, comboCount, selectedTitle, prestige } = state;
  const prestigeLevel = prestige?.level ?? 0;

  const energyColor =
    energy > 60 ? "#4caf50" : energy > 30 ? "#ff9800" : "#f44336";

  return (
    <>
      {/* Top HUD bar */}
      <div className="hud-top">
        <div className="hud-job">
          <span className="hud-job-emoji">{activeJob?.emoji ?? "💼"}</span>
          <div className="hud-job-info">
            <span className="hud-job-title">
              {activeJob?.title ?? "No Job"}
              {prestigeLevel > 0 && (
                <span className="hud-prestige-stars" title={`Prestige ${prestigeLevel}`}>
                  {"⭐".repeat(Math.min(prestigeLevel, 3))}
                </span>
              )}
            </span>
            <span className="hud-shift">Shift #{shiftNumber}</span>
            {selectedTitle && (
              <span className="hud-player-title">"{selectedTitle}"</span>
            )}
          </div>
        </div>

        <div className="hud-center">
          <div className="hud-energy-label">Energy</div>
          <div className="hud-energy-bar-track">
            <div
              className="hud-energy-bar-fill"
              style={{ width: `${energy}%`, backgroundColor: energyColor }}
            />
          </div>
          <div className="hud-energy-value">{energy}</div>
          {comboCount >= 3 && (
            <div className="hud-combo">🔥 ×{comboCount}</div>
          )}
        </div>

        <div className="hud-wallet">
          <div className="hud-wallet-row">
            <span className="hud-wallet-icon">💵</span>
            <span className="hud-wallet-amount">{formatMoney(wallet.dollars, "dollars")}</span>
          </div>
          <div className="hud-wallet-row">
            <span className="hud-wallet-icon">🪙</span>
            <span className="hud-wallet-amount">{formatMoney(wallet.gold, "gold")}</span>
          </div>
          {streak.count >= 2 && (
            <div className="hud-streak">🔥 {streak.count}-day streak</div>
          )}
        </div>
      </div>

      {/* Bottom HUD buttons */}
      <div className="hud-bottom-buttons">
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_SHIFT_LOG" })}>📋 Log</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_SHOP" })}>🛒 Shop</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_JOB_SHOP" })}>💼 Jobs</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_ACHIEVEMENTS" })}>🏆</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_GALLERY" })}>🏛️</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_REGULARS" })}>👥</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_CUSTOMIZATION" })}>🎨</button>
        <button className="btn btn-hud" onClick={onEmote}>😄</button>
        <button className="btn btn-hud" onClick={() => dispatch({ type: "OPEN_SETTINGS" })}>⚙️</button>
      </div>
    </>
  );
}
