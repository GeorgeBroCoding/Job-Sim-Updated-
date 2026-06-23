import { useCallback, useEffect, useRef, useState } from "react";
import type { MiniGameSpec, MiniGameTier } from "../game/miniGames";
import { bucketResult } from "../game/miniGames";

interface Props {
  spec: MiniGameSpec;
  onResult: (tier: MiniGameTier) => void;
}

// ─── ReflexTap ────────────────────────────────────────────────────────────────

function ReflexTap({ spec, onResult }: Props) {
  const [phase, setPhase] = useState<"wait" | "go" | "done">("wait");
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const minDelay = spec.params.minDelayMs ?? 400;
    const maxDelay = spec.params.maxDelayMs ?? 1200;
    const delay = minDelay + Math.random() * (maxDelay - minDelay);

    timerRef.current = setTimeout(() => {
      setPhase("go");
      startTimeRef.current = Date.now();
      // 5s timeout for no tap
      timerRef.current = setTimeout(() => {
        setPhase("done");
        onResult(bucketResult(spec, 5000));
      }, 5000);
    }, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [spec, onResult]);

  function handleTap() {
    if (phase !== "go") return;
    if (timerRef.current) clearTimeout(timerRef.current);
    const elapsed = Date.now() - startTimeRef.current;
    setPhase("done");
    onResult(bucketResult(spec, elapsed));
  }

  return (
    <div className="minigame-reflex">
      <div className="minigame-label">{spec.promptLabel}</div>
      {phase === "wait" && (
        <div className="minigame-wait">
          <div className="minigame-wait-circle" />
          <p>Get ready...</p>
        </div>
      )}
      {phase === "go" && (
        <button className="minigame-go-btn" onClick={handleTap}>
          TAP!
        </button>
      )}
      {phase === "done" && (
        <div className="minigame-done">Done!</div>
      )}
    </div>
  );
}

// ─── RhythmTap ────────────────────────────────────────────────────────────────

function RhythmTap({ spec, onResult }: Props) {
  const duration = spec.params.durationMs ?? 3000;
  const [progress, setProgress] = useState(0);
  const [taps, setTaps] = useState(0);
  const [done, setDone] = useState(false);
  const startRef = useRef<number>(Date.now());
  const rafRef = useRef<number>(0);
  const tapsRef = useRef(0);
  const expectedTaps = spec.params.expectedTaps ?? 8;

  useEffect(() => {
    startRef.current = Date.now();

    function tick() {
      const elapsed = Date.now() - startRef.current;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        const accuracy = Math.min(tapsRef.current / expectedTaps, 1);
        setDone(true);
        onResult(bucketResult(spec, accuracy));
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [spec, duration, expectedTaps, onResult]);

  function handleTap() {
    if (done) return;
    tapsRef.current += 1;
    setTaps((t) => t + 1);
  }

  return (
    <div className="minigame-rhythm">
      <div className="minigame-label">{spec.promptLabel}</div>
      <div className="minigame-rhythm-bar-track">
        <div
          className="minigame-rhythm-bar-fill"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <button
        className="minigame-rhythm-tap-btn"
        onClick={handleTap}
        disabled={done}
      >
        TAP ({taps})
      </button>
      {done && <div className="minigame-done">Done!</div>}
    </div>
  );
}

// ─── HoldRelease ─────────────────────────────────────────────────────────────

function HoldRelease({ spec, onResult }: Props) {
  const targetMs = spec.params.targetMs ?? 1000;
  const toleranceMs = spec.params.toleranceMs ?? 300; void toleranceMs;
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const pressTimeRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  function startHold() {
    if (done) return;
    setHolding(true);
    pressTimeRef.current = Date.now();

    function tick() {
      const elapsed = Date.now() - pressTimeRef.current;
      setHoldProgress(Math.min(elapsed / targetMs, 1));
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  function endHold() {
    if (!holding || done) return;
    cancelAnimationFrame(rafRef.current);
    const elapsed = Date.now() - pressTimeRef.current;
    const diff = Math.abs(elapsed - targetMs);
    setHolding(false);
    setDone(true);
    onResult(bucketResult(spec, diff));
  }

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const targetSec = (targetMs / 1000).toFixed(1);

  return (
    <div className="minigame-hold">
      <div className="minigame-label">{spec.promptLabel}</div>
      <p className="minigame-hint">Hold for {targetSec}s then release</p>
      <div className="minigame-hold-bar-track">
        <div
          className="minigame-hold-bar-fill"
          style={{
            width: `${holdProgress * 100}%`,
            background: holdProgress > 0.85 && holdProgress < 1.15 ? "#4caf50" : "#ff9800",
          }}
        />
        <div
          className="minigame-hold-target-marker"
          style={{ left: "85%" }}
        />
      </div>
      <button
        className={`minigame-hold-btn ${holding ? "minigame-hold-btn--active" : ""}`}
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerLeave={endHold}
        disabled={done}
      >
        {holding ? "Holding..." : "Hold"}
      </button>
      {done && <div className="minigame-done">Released!</div>}
    </div>
  );
}

// ─── AimTap ───────────────────────────────────────────────────────────────────

interface Target {
  id: number;
  x: number;
  y: number;
  hit: boolean;
}

function AimTap({ spec, onResult }: Props) {
  const count = Math.min(3, Math.max(1, spec.params.targetCount ?? 2));
  const [targets, setTargets] = useState<Target[]>(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 15 + Math.random() * 70,
      y: 20 + Math.random() * 60,
      hit: false,
    }))
  );
  const [done, setDone] = useState(false);
  const hitsRef = useRef(0);

  function handleHit(id: number) {
    if (done) return;
    setTargets((prev) => {
      const next = prev.map((t) => (t.id === id && !t.hit ? { ...t, hit: true } : t));
      hitsRef.current = next.filter((t) => t.hit).length;
      if (hitsRef.current >= count) {
        setTimeout(() => {
          setDone(true);
          onResult(bucketResult(spec, hitsRef.current / count));
        }, 200);
      }
      return next;
    });
  }

  // 8s timeout
  useEffect(() => {
    const t = setTimeout(() => {
      if (!done) {
        setDone(true);
        onResult(bucketResult(spec, hitsRef.current / count));
      }
    }, 8000);
    return () => clearTimeout(t);
  }, [done, count, spec, onResult]);

  return (
    <div className="minigame-aim">
      <div className="minigame-label">{spec.promptLabel}</div>
      <div className="minigame-aim-field">
        {targets.map((t) => (
          <button
            key={t.id}
            className={`minigame-aim-target ${t.hit ? "minigame-aim-target--hit" : ""}`}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            onClick={() => handleHit(t.id)}
            disabled={t.hit || done}
          >
            {t.hit ? "✓" : "●"}
          </button>
        ))}
      </div>
      <p className="minigame-hint">
        {hitsRef.current}/{count} targets hit
      </p>
      {done && <div className="minigame-done">Done!</div>}
    </div>
  );
}

// ─── SequenceTap ─────────────────────────────────────────────────────────────

const DIRS = ["↑", "↓", "←", "→"] as const;
type Dir = (typeof DIRS)[number];

function SequenceTap({ spec, onResult }: Props) {
  const length = Math.min(6, Math.max(2, spec.params.sequenceLength ?? 4));
  const [sequence] = useState<Dir[]>(() =>
    Array.from({ length }, () => DIRS[Math.floor(Math.random() * 4)])
  );
  const [phase, setPhase] = useState<"show" | "input">("show");
  const [inputIdx, setInputIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  // Show sequence for 2s then switch to input
  useEffect(() => {
    const t = setTimeout(() => setPhase("input"), 2200);
    return () => clearTimeout(t);
  }, []);

  const handleDir = useCallback(
    (dir: Dir) => {
      if (done || phase !== "input") return;
      const isCorrect = dir === sequence[inputIdx];
      const nextIdx = inputIdx + 1;
      const newCorrect = isCorrect ? correct + 1 : correct;

      if (nextIdx >= length) {
        setDone(true);
        onResult(bucketResult(spec, newCorrect / length));
      } else {
        setCorrect(newCorrect);
        setInputIdx(nextIdx);
      }
    },
    [done, phase, sequence, inputIdx, correct, length, spec, onResult]
  );

  return (
    <div className="minigame-sequence">
      <div className="minigame-label">{spec.promptLabel}</div>
      {phase === "show" ? (
        <div className="minigame-sequence-display">
          {sequence.map((d, i) => (
            <span key={i} className="minigame-sequence-arrow">
              {d}
            </span>
          ))}
        </div>
      ) : (
        <>
          <p className="minigame-hint">
            Step {inputIdx + 1} / {length}
          </p>
          <div className="minigame-sequence-btns">
            <div className="minigame-sequence-row">
              <div className="minigame-sequence-spacer" />
              <button className="minigame-dir-btn" onClick={() => handleDir("↑")} disabled={done}>
                ↑
              </button>
              <div className="minigame-sequence-spacer" />
            </div>
            <div className="minigame-sequence-row">
              <button className="minigame-dir-btn" onClick={() => handleDir("←")} disabled={done}>
                ←
              </button>
              <button className="minigame-dir-btn" onClick={() => handleDir("↓")} disabled={done}>
                ↓
              </button>
              <button className="minigame-dir-btn" onClick={() => handleDir("→")} disabled={done}>
                →
              </button>
            </div>
          </div>
        </>
      )}
      {done && <div className="minigame-done">Done!</div>}
    </div>
  );
}

// ─── MiniGameOverlay ─────────────────────────────────────────────────────────

export default function MiniGameOverlay({ spec, onResult }: Props) {
  return (
    <div className="minigame-overlay">
      <div className="minigame-box">
        {spec.type === "reflexTap" && <ReflexTap spec={spec} onResult={onResult} />}
        {spec.type === "rhythmTap" && <RhythmTap spec={spec} onResult={onResult} />}
        {spec.type === "holdRelease" && <HoldRelease spec={spec} onResult={onResult} />}
        {spec.type === "aimTap" && <AimTap spec={spec} onResult={onResult} />}
        {spec.type === "sequenceTap" && <SequenceTap spec={spec} onResult={onResult} />}
      </div>
    </div>
  );
}
