import type { GameAction } from "../game/state";

interface Props {
  message: string | null;
  dispatch: React.Dispatch<GameAction>;
}

export default function ErrorBanner({ message, dispatch }: Props) {
  if (!message) return null;

  return (
    <div className="error-banner">
      <span>{message}</span>
      <button
        className="btn btn-sm"
        onClick={() => dispatch({ type: "DISMISS_ERROR" })}
      >
        Dismiss
      </button>
    </div>
  );
}
