import { useEffect, useRef } from "react";
import type { GameAction, GameState } from "../game/state";

const FLAVOR_STRINGS = [
  "Your first moment on the job begins.",
  "The shift starts. Something is already happening.",
  "Here we go. Try not to make it weird.",
];

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export default function LoadingScreen({ state, dispatch }: Props) {
  const didRunRef = useRef(false);

  useEffect(() => {
    if (didRunRef.current) return;
    didRunRef.current = true;

    const flavor = FLAVOR_STRINGS[Math.floor(Math.random() * FLAVOR_STRINGS.length)] ?? FLAVOR_STRINGS[0]!;

    const timer = setTimeout(() => {
      dispatch({
        type: "SET_NARRATION",
        narration: flavor,
        options: [],
        isEvent: false,
      });
      dispatch({ type: "SET_SCREEN", screen: "game" });
    }, 400);

    return () => clearTimeout(timer);
  }, [dispatch]);

  const job = state.activeJob;

  return (
    <div className="loading-screen">
      <div className="loading-content">
        {job && (
          <>
            <div className="loading-emoji">{job.emoji}</div>
            <h2 className="loading-title">Starting shift at</h2>
            <h3 className="loading-job">{job.title}</h3>
          </>
        )}
        <div className="loading-dots">
          <span /><span /><span />
        </div>
        <p className="loading-flavor">
          {job?.setting ?? "Preparing your workspace…"}
        </p>
      </div>
    </div>
  );
}
