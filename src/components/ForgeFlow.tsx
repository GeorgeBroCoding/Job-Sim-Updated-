import { useState } from "react";
import { FORGE_TREE, FORGE_LEAVES, FORGE_ROOTS } from "../game/forgeTree";
import { callForge, GameMasterParseError } from "../game/api";
import type { GameAction } from "../game/state";

interface Props {
  dispatch: React.Dispatch<GameAction>;
  onClose: () => void;
}

type ForgeStep = "root" | "branch" | "leaf" | "forging" | "error";

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

export default function ForgeFlow({ dispatch, onClose }: Props) {
  const [step, setStep] = useState<ForgeStep>("root");
  const [selectedRoot, setSelectedRoot] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [forgedConcept, setForgedConcept] = useState<string | null>(null);
  const [forgeError, setForgeError] = useState<string | null>(null);

  function handleRoot(root: string) {
    if (root === "Surprise Me") {
      const randomRoot = pickRandom(FORGE_ROOTS);
      const branches = FORGE_TREE[randomRoot] ?? [];
      const filteredBranches = branches.filter((b) => b !== "Surprise Me");
      const randomBranch = pickRandom(filteredBranches);
      const leaves = FORGE_LEAVES[randomBranch] ?? [];
      const filteredLeaves = leaves.filter((l) => l !== "Surprise Me");
      const randomLeaf = pickRandom(filteredLeaves);
      const concept = `${randomRoot} > ${randomBranch} > ${randomLeaf}`;
      finishForge(concept);
      return;
    }
    setSelectedRoot(root);
    setStep("branch");
  }

  function handleBranch(branch: string) {
    if (!selectedRoot) return;
    if (branch === "Surprise Me") {
      const branches = (FORGE_TREE[selectedRoot] ?? []).filter((b) => b !== "Surprise Me");
      const randomBranch = pickRandom(branches);
      const leaves = FORGE_LEAVES[randomBranch] ?? [];
      const filteredLeaves = leaves.filter((l) => l !== "Surprise Me");
      const randomLeaf = pickRandom(filteredLeaves);
      const concept = `${selectedRoot} > ${randomBranch} > ${randomLeaf}`;
      finishForge(concept);
      return;
    }
    setSelectedBranch(branch);
    setStep("leaf");
  }

  function handleLeaf(leaf: string) {
    if (!selectedRoot || !selectedBranch) return;
    if (leaf === "Surprise Me") {
      const leaves = (FORGE_LEAVES[selectedBranch] ?? []).filter((l) => l !== "Surprise Me");
      const randomLeaf = pickRandom(leaves);
      const concept = `${selectedRoot} > ${selectedBranch} > ${randomLeaf}`;
      finishForge(concept);
      return;
    }
    const concept = `${selectedRoot} > ${selectedBranch} > ${leaf}`;
    finishForge(concept);
  }

  async function finishForge(concept: string) {
    setForgedConcept(concept);
    setStep("forging");
    setForgeError(null);

    try {
      const job = await callForge(concept);
      dispatch({ type: "ADD_DISCOVERED_JOB", job });
      dispatch({ type: "SWITCH_JOB", job });
      dispatch({ type: "CLOSE_JOB_SHOP" });
      dispatch({ type: "SET_SCREEN", screen: "loading" });
      onClose();
    } catch (err) {
      const msg = err instanceof GameMasterParseError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to forge job";
      setForgeError(msg);
      setStep("error");
    }
  }

  const branches = selectedRoot ? (FORGE_TREE[selectedRoot] ?? []) : [];
  const leaves = selectedBranch ? (FORGE_LEAVES[selectedBranch] ?? []) : [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal forge-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 className="modal-title">⚒️ Forge a Job</h2>
            {step !== "root" && step !== "forging" && step !== "error" && (
              <p className="forge-breadcrumb">
                {selectedRoot}
                {selectedBranch ? ` › ${selectedBranch}` : ""}
              </p>
            )}
          </div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Steps */}
        {step === "root" && (
          <div className="forge-body">
            <p className="forge-prompt">Choose a world to forge from:</p>
            <div className="forge-grid">
              {FORGE_ROOTS.map((root) => (
                <button
                  key={root}
                  className="forge-tile"
                  onClick={() => handleRoot(root)}
                >
                  {root === "Real-World" && "🌍"}
                  {root === "Historical" && "📜"}
                  {root === "Fantasy" && "🧙"}
                  {root === "Sci-Fi" && "🚀"}
                  <span>{root}</span>
                </button>
              ))}
              <button
                className="forge-tile forge-tile--surprise"
                onClick={() => handleRoot("Surprise Me")}
              >
                🎲
                <span>Surprise Me</span>
              </button>
            </div>
          </div>
        )}

        {step === "branch" && selectedRoot && (
          <div className="forge-body">
            <p className="forge-prompt">Pick a category within <strong>{selectedRoot}</strong>:</p>
            <button className="btn btn-ghost forge-back" onClick={() => setStep("root")}>
              ← Back
            </button>
            <div className="forge-grid">
              {branches.map((branch) => (
                <button
                  key={branch}
                  className={`forge-tile ${branch === "Surprise Me" ? "forge-tile--surprise" : ""}`}
                  onClick={() => handleBranch(branch)}
                >
                  {branch === "Surprise Me" ? "🎲" : "📂"}
                  <span>{branch}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "leaf" && selectedBranch && (
          <div className="forge-body">
            <p className="forge-prompt">Choose a role within <strong>{selectedBranch}</strong>:</p>
            <button
              className="btn btn-ghost forge-back"
              onClick={() => { setSelectedBranch(null); setStep("branch"); }}
            >
              ← Back
            </button>
            <div className="forge-grid">
              {leaves.map((leaf) => (
                <button
                  key={leaf}
                  className={`forge-tile ${leaf === "Surprise Me" ? "forge-tile--surprise" : ""}`}
                  onClick={() => handleLeaf(leaf)}
                >
                  {leaf === "Surprise Me" ? "🎲" : "💼"}
                  <span>{leaf}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "forging" && (
          <div className="forge-body forge-body--center">
            <div className="forge-loading-emoji">⚒️</div>
            <p className="forge-loading-text">Forging your job…</p>
            {forgedConcept && (
              <p className="forge-concept">{forgedConcept}</p>
            )}
            <div className="loading-dots" style={{ marginTop: 8 }}>
              <span /><span /><span />
            </div>
          </div>
        )}

        {step === "error" && (
          <div className="forge-body forge-body--center">
            <div className="forge-loading-emoji">❌</div>
            <p className="forge-loading-text">Forge failed</p>
            {forgeError && <p className="forge-concept" style={{ color: "#f88" }}>{forgeError}</p>}
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setStep("root")}>
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
