import { useEffect, useReducer } from "react";
import { gameReducer, createInitialState } from "./game/state";
import TitleScreen from "./components/TitleScreen";
import PickScreen from "./components/PickScreen";
import LoadingScreen from "./components/LoadingScreen";
import GameScreen from "./components/GameScreen";
import "./styles.css";

function todayString(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  // Streak check on mount
  useEffect(() => {
    const today = todayString();
    const { streak } = state;

    if (streak.lastPlayedDate === today) {
      // Already played today, no change needed
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    if (streak.lastPlayedDate === yesterdayStr) {
      // Consecutive day — increment streak
      dispatch({
        type: "UPDATE_STREAK",
        count: streak.count + 1,
        lastPlayedDate: today,
      });
    } else if (streak.lastPlayedDate === "") {
      // First ever play
      dispatch({
        type: "UPDATE_STREAK",
        count: 1,
        lastPlayedDate: today,
      });
    } else {
      // Streak broken
      dispatch({
        type: "UPDATE_STREAK",
        count: 1,
        lastPlayedDate: today,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  switch (state.screen) {
    case "title":
      return <TitleScreen dispatch={dispatch} />;
    case "pick":
      return <PickScreen state={state} dispatch={dispatch} />;
    case "loading":
      return <LoadingScreen state={state} dispatch={dispatch} />;
    case "game":
      return <GameScreen state={state} dispatch={dispatch} />;
    default:
      return <TitleScreen dispatch={dispatch} />;
  }
}
