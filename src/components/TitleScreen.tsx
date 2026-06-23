import type { GameAction } from "../game/state";

interface Props {
  dispatch: React.Dispatch<GameAction>;
}

export default function TitleScreen({ dispatch }: Props) {
  return (
    <div className="title-screen">
      <div className="title-content">
        <div className="title-badge">v0.1</div>
        <h1 className="title-heading">
          <span className="title-emoji">💼</span>
          <br />
          Job Sim
        </h1>
        <p className="title-tagline">
          A first-person career in every world — real, historical, fantastical, and beyond.
        </p>
        <button
          className="btn btn-primary btn-large"
          onClick={() => dispatch({ type: "SET_SCREEN", screen: "pick" })}
        >
          Punch In
        </button>
        <p className="title-hint">Tap to choose your first job and start your shift.</p>
      </div>
    </div>
  );
}
