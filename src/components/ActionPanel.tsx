interface ActionPanelProps {
  narration: string;
  options: string[];
  isLoading: boolean;
  isEvent: boolean;
  onTakeAction: (option: string) => void | Promise<void>;
  onWalkAway: () => void;
  errorMessage: string | null;
  onDismissError: () => void;
  onRetry?: () => void;
  comboCount?: number;
}

const WILDCARD = "🎲 Do something completely unexpected";


export default function ActionPanel({
  narration,
  options,
  isLoading,
  isEvent,
  onTakeAction,
  onWalkAway,
  errorMessage,
  onDismissError,
  onRetry,
  comboCount = 0,
}: ActionPanelProps) {
  const allOptions = options.length > 0 ? [...options, WILDCARD] : [];

  return (
    <div className="action-panel-overlay">
      <div className={`action-panel-box ${isEvent ? "action-panel-box--event" : ""}`}>
        {/* Event header strip */}
        {isEvent && (
          <div className="action-event-header">
            <span className="action-event-lightning">⚡</span>
            <span className="action-event-text">Special Event</span>
            <span className="action-event-lightning">⚡</span>
          </div>
        )}

        {/* Narration */}
        {narration && (
          <div className="action-narration">{narration}</div>
        )}

        {/* Error state */}
        {errorMessage && (
          <div className="action-error-box">
            <p className="action-error-text">{errorMessage}</p>
            <div className="action-error-buttons">
              {onRetry && (
                <button className="btn btn-sm" onClick={onRetry}>
                  Retry
                </button>
              )}
              <button className="btn btn-sm" onClick={onDismissError}>
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Options or loading */}
        {comboCount >= 3 && (
          <div className="action-combo-banner">🔥 {comboCount}-turn combo — bonus active!</div>
        )}

        <div className="action-options" style={{ pointerEvents: isLoading ? "none" : "auto", opacity: isLoading ? 0.5 : 1 }}>
          {isLoading ? (
            <div className="action-loading">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
          ) : (
            allOptions.map((option, i) => (
              <button
                key={i}
                className={`btn btn-action${option === WILDCARD ? " btn-action--wild" : ""}`}
                onClick={() => onTakeAction(option)}
                disabled={isLoading}
              >
                <span className="action-num">{option !== WILDCARD ? i + 1 : "?"}</span>
                <span className="action-text">{option}</span>
              </button>
            ))
          )}
        </div>

        {/* Walk Away */}
        {!isLoading && (
          <button className="btn btn-walk-away" onClick={onWalkAway}>
            Walk Away
          </button>
        )}
      </div>
    </div>
  );
}
