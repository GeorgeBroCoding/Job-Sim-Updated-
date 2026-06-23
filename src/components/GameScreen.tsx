import { useCallback, useEffect, useRef, useState } from "react";
import ThreeCanvas from "./ThreeCanvas";
import Hud from "./Hud";
import ActionPanel from "./ActionPanel";
import ShopModal from "./ShopModal";
import JobShopModal from "./JobShopModal";
import ShiftLogModal from "./ShiftLogModal";
import MiniGameOverlay from "./MiniGameOverlay";
import AchievementToast from "./AchievementToast";
import AchievementsModal from "./AchievementsModal";
import RegularsPanel from "./RegularsPanel";
import CareerCard from "./CareerCard";
import CustomizationPanel from "./CustomizationPanel";
import SettingsPanel from "./SettingsPanel";
import EmoteWheel from "./EmoteWheel";
import TrophyGallery from "./TrophyGallery";
import type { GameAction, GameState } from "../game/state";
import { JOB_ROSTER } from "../game/jobs";
import { callGameMaster, GameMasterParseError } from "../game/api";
import { ACHIEVEMENTS } from "../game/achievements";
import type { MiniGameSpec, MiniGameTier } from "../game/miniGames";
import { rollSceneConditions } from "../game/sceneConditions";
import { startMusic, stopMusic, playSFX, setMuted } from "../game/audio";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

interface ToastEntry {
  id: number;
  title: string;
  emoji: string;
}

let toastSeq = 0;

export default function GameScreen({ state, dispatch }: Props) {
  const {
    shopOpen, jobShopOpen, shiftLogOpen, achievementsOpen, regularsOpen, customizationOpen,
    settingsOpen, galleryOpen, photoModeOpen,
    currentNarration, currentOptions, currentIsEvent,
    errorMessage, loadingTurn, gmHistory, activeJob, energy, inventory,
    consecutiveNegativeTurns, shiftNumber, activeCompanionId, sceneConditions,
    activeSideHustleJobId, turnsSinceLastSideHustleTick, discoveredJobs,
    chaosLevel, comboCount, muted,
  } = state;

  // Local UI state
  const [actionPanelOpen, setActionPanelOpen] = useState(false);
  const [nearbyLabel, setNearbyLabel] = useState<string | null>(null);
  const [failedOption, setFailedOption] = useState<string | null>(null);
  const [pendingMiniGame, setPendingMiniGame] = useState<MiniGameSpec | null>(null);
  const [pendingMiniGameCallback, setPendingMiniGameCallback] = useState<((tier: MiniGameTier) => void) | null>(null);
  const [toastQueue, setToastQueue] = useState<ToastEntry[]>([]);
  const [careerCardOpen, setCareerCardOpen] = useState(false);
  const [emoteWheelOpen, setEmoteWheelOpen] = useState(false);
  const [emoteToast, setEmoteToast] = useState<string | null>(null);

  // Stable refs
  const actionPanelOpenRef = useRef(actionPanelOpen);
  useEffect(() => { actionPanelOpenRef.current = actionPanelOpen; }, [actionPanelOpen]);

  const loadingTurnRef = useRef(loadingTurn);
  useEffect(() => { loadingTurnRef.current = loadingTurn; }, [loadingTurn]);

  const gmHistoryRef = useRef(gmHistory);
  useEffect(() => { gmHistoryRef.current = gmHistory; }, [gmHistory]);

  const currentOptionsRef = useRef(currentOptions);
  useEffect(() => { currentOptionsRef.current = currentOptions; }, [currentOptions]);

  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  // Derived data
  const ownedItemNames = inventory.map((e) => e.name);

  // ── Energy regeneration ────────────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: "TICK_ENERGY" });
    }, 4000);
    return () => clearInterval(id);
  }, [dispatch]);

  // ── Sync mute state to audio engine ───────────────────────────────────────
  useEffect(() => { setMuted(muted); }, [muted]);

  // ── Music: start/stop with job ─────────────────────────────────────────────
  useEffect(() => {
    if (activeJob && !muted) startMusic(activeJob.musicMood);
    return () => stopMusic();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeJob?.id, muted]);

  // ── Combo SFX ─────────────────────────────────────────────────────────────
  const prevComboRef = useRef(0);
  useEffect(() => {
    if (comboCount >= 3 && comboCount > prevComboRef.current) {
      playSFX("combo");
    }
    prevComboRef.current = comboCount;
  }, [comboCount]);

  // ── Roll scene conditions when job changes ────────────────────────────────
  const prevJobIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (activeJob && activeJob.id !== prevJobIdRef.current) {
      prevJobIdRef.current = activeJob.id;
      const isIndoor = activeJob.setPieces.includes("indoor");
      dispatch({ type: "ROLL_SCENE_CONDITIONS", conditions: rollSceneConditions(isIndoor) });
    }
  }, [activeJob, dispatch]);

  // ── Achievement check ──────────────────────────────────────────────────────
  const checkAchievements = useCallback((currentState: GameState) => {
    for (const achievement of ACHIEVEMENTS) {
      const alreadyUnlocked = currentState.achievementsUnlocked.some((a) => a.id === achievement.id);
      if (!alreadyUnlocked && achievement.check(currentState)) {
        dispatch({
          type: "UNLOCK_ACHIEVEMENT",
          id: achievement.id,
          timestamp: Date.now(),
          shiftNumber: currentState.shiftNumber,
        });
        setToastQueue((q) => [
          ...q,
          { id: ++toastSeq, title: achievement.title, emoji: achievement.emoji },
        ]);
      }
    }
  }, [dispatch]);

  // ── Mini-game trigger ──────────────────────────────────────────────────────
  function triggerMiniGame(spec: MiniGameSpec): Promise<MiniGameTier> {
    return new Promise((resolve) => {
      setPendingMiniGame(spec);
      setPendingMiniGameCallback(() => (tier: MiniGameTier) => {
        setPendingMiniGame(null);
        setPendingMiniGameCallback(null);
        resolve(tier);
      });
    });
  }

  // ── Turn flow ──────────────────────────────────────────────────────────────

  const startFirstTurn = useCallback(async () => {
    if (!activeJob) return;
    dispatch({ type: "SET_LOADING_TURN", loading: true });
    const conditionsCtx = sceneConditions
      ? ` It is ${sceneConditions.timeOfDay}, ${sceneConditions.weather} weather.`
      : "";
    const seedTurn = { role: "user" as const, content: `Begin the first moment of this shift.${conditionsCtx}` };
    try {
      const result = await callGameMaster(activeJob, ownedItemNames, energy, [seedTurn], chaosLevel, comboCount);
      dispatch({ type: "ADD_GM_HISTORY", turn: seedTurn });
      dispatch({ type: "ADD_GM_HISTORY", turn: { role: "assistant", content: result.narration } });
      dispatch({
        type: "RESOLVE_TURN",
        narration: result.narration,
        options: result.options,
        earned: result.earned,
        currency: result.currency,
        isEvent: result.isEvent,
        npcUpdates: result.npcUpdates,
      });

      // NPC relationships
      if (result.npcUpdates.length > 0) {
        dispatch({
          type: "UPDATE_NPC_RELATIONSHIPS",
          updates: result.npcUpdates,
          shiftNumber: stateRef.current.shiftNumber,
        });
      }

      // Achievement check after state update
      setTimeout(() => checkAchievements(stateRef.current), 100);
    } catch (err) {
      const msg = err instanceof GameMasterParseError ? err.message : err instanceof Error ? err.message : "Unknown error";
      dispatch({ type: "SET_ERROR", message: msg });
    } finally {
      dispatch({ type: "SET_LOADING_TURN", loading: false });
    }
  }, [activeJob, ownedItemNames, energy, dispatch, checkAchievements, sceneConditions, chaosLevel, comboCount]);

  const handleTakeAction = useCallback(async (optionText: string) => {
    if (loadingTurnRef.current) return;
    if (!activeJob) return;

    setFailedOption(null);

    const userTurn = { role: "user" as const, content: optionText };
    dispatch({ type: "ADD_GM_HISTORY", turn: userTurn });
    dispatch({ type: "SET_LOADING_TURN", loading: true });

    const historyWithNew = [...gmHistoryRef.current, userTurn];

    try {
      const result = await callGameMaster(activeJob, ownedItemNames, energy, historyWithNew, stateRef.current.chaosLevel, stateRef.current.comboCount);

      // Handle mini-game if present
      let miniGameSuffix = "";
      if (result.miniGame) {
        const tier = await triggerMiniGame(result.miniGame);
        miniGameSuffix = ` [MiniGame:${tier}]`;
      }

      // Handle reflex check
      let reflexSuffix = "";
      if (result.reflexCheck) {
        const reflexSpec = {
          type: "reflexTap" as const,
          params: {},
          promptLabel: "Snap decision! Tap fast!",
        };
        const tier = await triggerMiniGame(reflexSpec);
        reflexSuffix = ` [Reflex:${tier}]`;
      }

      const finalNarration = result.narration + miniGameSuffix + reflexSuffix;

      dispatch({ type: "ADD_GM_HISTORY", turn: { role: "assistant", content: finalNarration } });
      dispatch({
        type: "RESOLVE_TURN",
        narration: result.narration,
        options: result.options,
        earned: result.earned,
        currency: result.currency,
        isEvent: result.isEvent,
        npcUpdates: result.npcUpdates,
      });

      // NPC relationships
      if (result.npcUpdates.length > 0) {
        dispatch({
          type: "UPDATE_NPC_RELATIONSHIPS",
          updates: result.npcUpdates,
          shiftNumber: shiftNumber,
        });
      }

      // SFX
      if (result.earned > 0) playSFX("earn");
      else if (result.earned < 0) playSFX("error");

      // Check if GM fired us
      if (result.fired && activeJob) {
        playSFX("fire");
        stopMusic();
        dispatch({ type: "FIRE_FROM_JOB", jobId: activeJob.id });
        return;
      }

      // Check consecutive negative turns (3+ = fired)
      const newConsecutive = result.earned < 0 ? consecutiveNegativeTurns + 1 : 0;
      if (newConsecutive >= 3 && activeJob) {
        playSFX("fire");
        stopMusic();
        dispatch({ type: "FIRE_FROM_JOB", jobId: activeJob.id });
        return;
      }

      // Side hustle tick
      if (activeSideHustleJobId && (turnsSinceLastSideHustleTick + 1) >= 4) {
        const sideJob = [...JOB_ROSTER, ...discoveredJobs].find(j => j.id === activeSideHustleJobId);
        if (sideJob) {
          const sideEarned = Math.round(sideJob.rate * 0.5 + Math.random() * sideJob.rate * 0.25);
          dispatch({ type: "RESOLVE_SIDE_HUSTLE", earned: sideEarned, currency: sideJob.currency, jobTitle: sideJob.title, jobEmoji: sideJob.emoji });
          setToastQueue(q => [...q, { id: ++toastSeq, title: `Side hustle: +${sideEarned} ${sideJob.currency}`, emoji: sideJob.emoji }]);
        }
      }
      dispatch({ type: "TICK_SIDE_HUSTLE" });

      // Achievement check
      setTimeout(() => checkAchievements(stateRef.current), 100);
    } catch (err) {
      const msg = err instanceof GameMasterParseError ? err.message : err instanceof Error ? err.message : "Unknown error";
      dispatch({ type: "SET_ERROR", message: msg });
      setFailedOption(optionText);
    } finally {
      dispatch({ type: "SET_LOADING_TURN", loading: false });
    }
  }, [activeJob, ownedItemNames, energy, dispatch, checkAchievements, consecutiveNegativeTurns, shiftNumber, activeSideHustleJobId, turnsSinceLastSideHustleTick, discoveredJobs]);

  const handleInteract = useCallback(() => {
    if (actionPanelOpenRef.current) return;
    setActionPanelOpen(true);
    if (gmHistoryRef.current.length === 0) {
      startFirstTurn();
    }
  }, [startFirstTurn]);

  const handleWalkAway = useCallback(() => {
    setActionPanelOpen(false);
  }, []);

  const handleDismissError = useCallback(() => {
    dispatch({ type: "DISMISS_ERROR" });
  }, [dispatch]);

  const handleRetry = useCallback(() => {
    if (failedOption) {
      dispatch({ type: "DISMISS_ERROR" });
      handleTakeAction(failedOption);
    }
  }, [failedOption, handleTakeAction, dispatch]);

  // ── E key and number key shortcuts ────────────────────────────────────────
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.code === "KeyE" &&
        !actionPanelOpenRef.current &&
        nearbyLabel !== null
      ) {
        handleInteract();
        return;
      }

      if (actionPanelOpenRef.current && !loadingTurnRef.current) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 5) {
          const opt = currentOptionsRef.current[num - 1];
          if (opt) {
            handleTakeAction(opt);
          }
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nearbyLabel, handleInteract, handleTakeAction]);

  // ── Nearby label callback ─────────────────────────────────────────────────
  const handleNearbyChange = useCallback((label: string | null) => {
    setNearbyLabel(label);
  }, []);

  const isPaused = actionPanelOpen || shopOpen || jobShopOpen;

  return (
    <div className="game-screen">
      {/* 3D World */}
      {activeJob && (
        <ThreeCanvas
          job={activeJob}
          isPaused={isPaused}
          onNearbyChange={handleNearbyChange}
          activeCompanionId={activeCompanionId}
          conditions={sceneConditions}
        />
      )}

      {/* HUD overlay — hidden in photo mode */}
      {!photoModeOpen && <Hud state={state} dispatch={dispatch} onEmote={() => setEmoteWheelOpen(true)} />}

      {/* Photo mode overlay */}
      {photoModeOpen && (
        <button
          className="photo-mode-exit"
          onClick={() => dispatch({ type: "TOGGLE_PHOTO_MODE" })}
        >
          📷 Exit Photo Mode
        </button>
      )}

      {/* Emote toast */}
      {emoteToast && (
        <div className="emote-toast">{emoteToast}</div>
      )}

      {/* Interact prompt pill */}
      {!actionPanelOpen && !photoModeOpen && (
        <div
          className="interact-prompt"
          style={{ opacity: nearbyLabel ? 1 : 0, pointerEvents: nearbyLabel ? "auto" : "none" }}
          onClick={nearbyLabel ? handleInteract : undefined}
        >
          <span className="interact-icon">⊙</span>
          <span className="interact-label">Interact — {nearbyLabel ?? ""}</span>
        </div>
      )}

      {/* Action Panel */}
      {actionPanelOpen && !pendingMiniGame && !photoModeOpen && (
        <ActionPanel
          narration={currentNarration}
          options={currentOptions}
          isLoading={loadingTurn}
          isEvent={currentIsEvent}
          onTakeAction={handleTakeAction}
          onWalkAway={handleWalkAway}
          errorMessage={errorMessage}
          onDismissError={handleDismissError}
          onRetry={failedOption ? handleRetry : undefined}
          comboCount={comboCount}
        />
      )}

      {/* Mini-game overlay */}
      {pendingMiniGame && pendingMiniGameCallback && (
        <MiniGameOverlay
          spec={pendingMiniGame}
          onResult={pendingMiniGameCallback}
        />
      )}

      {/* Achievement toasts */}
      <div className="achievement-toasts-container">
        {toastQueue.map((toast) => (
          <AchievementToast
            key={toast.id}
            title={toast.title}
            emoji={toast.emoji}
            onDismiss={() =>
              setToastQueue((q) => q.filter((t) => t.id !== toast.id))
            }
          />
        ))}
      </div>

      {/* Subtitle strip — only when action panel is closed */}
      {!actionPanelOpen && currentNarration && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "8px 16px",
            background: "rgba(0,0,0,0.6)",
            color: "#e8e0d0",
            fontSize: "13px",
            lineHeight: "1.4",
            pointerEvents: "none",
            zIndex: 10,
          }}
        >
          {currentNarration}
        </div>
      )}

      {/* Modals */}
      {shopOpen && <ShopModal state={state} dispatch={dispatch} />}
      {jobShopOpen && <JobShopModal state={state} dispatch={dispatch} />}
      {shiftLogOpen && <ShiftLogModal state={state} dispatch={dispatch} />}
      {achievementsOpen && <AchievementsModal state={state} dispatch={dispatch} onShareCard={() => { dispatch({ type: "CLOSE_ACHIEVEMENTS" }); setCareerCardOpen(true); }} />}
      {regularsOpen && <RegularsPanel state={state} dispatch={dispatch} />}
      {careerCardOpen && <CareerCard state={state} onClose={() => setCareerCardOpen(false)} />}
      {customizationOpen && <CustomizationPanel state={state} dispatch={dispatch} />}
      {settingsOpen && <SettingsPanel state={state} dispatch={dispatch} />}
      {galleryOpen && <TrophyGallery state={state} dispatch={dispatch} />}

      {/* Emote wheel */}
      {emoteWheelOpen && (
        <EmoteWheel
          onSelect={(emote) => {
            playSFX("click");
            setEmoteToast(`${emote.emoji} ${emote.label}!`);
            setTimeout(() => setEmoteToast(null), 2000);
          }}
          onClose={() => setEmoteWheelOpen(false)}
        />
      )}
    </div>
  );
}
