import { useState } from "react";
import { JOB_ROSTER } from "../game/jobs";
import { TIERS, TIER_ORDER, isJobUnlocked, formatMoney } from "../game/constants";
import type { GameAction, GameState, Tier } from "../game/state";
import { getJobShiftCount } from "../game/state";
import ForgeFlow from "./ForgeFlow";
import DesignJobFlow from "./DesignJobFlow";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

function getCooldownLabel(unlocksAt: number): string {
  const remaining = unlocksAt - Date.now();
  if (remaining <= 0) return "";
  const minutes = Math.ceil(remaining / 60000);
  return `${minutes}m cooldown`;
}

export default function JobShopModal({ state, dispatch }: Props) {
  const [selectedTier, setSelectedTier] = useState<Tier>("starter");
  const [forgeOpen, setForgeOpen] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);

  const { wallet, activeJob, firedJobs, ledger, activeSideHustleJobId } = state;
  const dollars = wallet.dollars;

  const allJobs = [...JOB_ROSTER, ...state.discoveredJobs];
  const jobsInTier = allJobs.filter((j) => j.tier === selectedTier);

  function handleSwitch(jobId: string) {
    const job = allJobs.find((j) => j.id === jobId);
    if (!job) return;
    if (!isJobUnlocked(job.tier, dollars)) return;
    const firedUntil = firedJobs[jobId];
    if (firedUntil && Date.now() < firedUntil) return;
    dispatch({ type: "SWITCH_JOB", job });
    dispatch({ type: "CLOSE_JOB_SHOP" });
    dispatch({ type: "SET_SCREEN", screen: "loading" });
  }

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_JOB_SHOP" })}>
      <div className="modal job-shop-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">💼 Job Board</h2>
          <button
            className="btn btn-icon"
            onClick={() => dispatch({ type: "CLOSE_JOB_SHOP" })}
            aria-label="Close job board"
          >
            ✕
          </button>
        </div>

        <div className="shop-wallet-bar">
          <span>💵 {dollars.toLocaleString()} dollars</span>
          <span>🪙 {wallet.gold.toLocaleString()} gold</span>
        </div>

        <p className="job-shop-hint">
          Switch jobs anytime — your wallet, inventory, and history carry over.
        </p>

        {/* Tier Tabs */}
        <div className="tier-tabs tier-tabs--compact">
          {TIER_ORDER.map((tier) => {
            const info = TIERS[tier];
            const unlocked = isJobUnlocked(tier, dollars);
            const active = selectedTier === tier;
            return (
              <button
                key={tier}
                className={`tier-tab ${active ? "tier-tab--active" : ""} ${!unlocked ? "tier-tab--locked" : ""}`}
                style={{ "--tier-accent": info.accent } as React.CSSProperties}
                onClick={() => setSelectedTier(tier)}
              >
                {info.label}
                {!unlocked && <span className="tier-tab-req"> 🔒</span>}
              </button>
            );
          })}
        </div>

        {/* Jobs in selected tier */}
        <div className="job-shop-list">
          {jobsInTier.map((job) => {
            const unlocked = isJobUnlocked(job.tier, dollars);
            const isActive = activeJob?.id === job.id;
            const tierInfo = TIERS[job.tier];
            const firedUntil = firedJobs[job.id];
            const isFired = firedUntil !== undefined && Date.now() < firedUntil;
            const cooldownLabel = isFired ? getCooldownLabel(firedUntil) : "";
            const mastered = getJobShiftCount(ledger, job.title) >= 10;
            const isSideHustle = activeSideHustleJobId === job.id;

            return (
              <div
                key={job.id}
                className={`job-shop-item ${isActive ? "job-shop-item--active" : ""} ${!unlocked ? "job-shop-item--locked" : ""} ${isFired ? "job-shop-item--fired" : ""}`}
                style={{ "--tier-accent": tierInfo.accent } as React.CSSProperties}
              >
                <div className="job-shop-item-emoji">{job.emoji}</div>
                <div className="job-shop-item-info">
                  <div className="job-shop-item-title">{job.title}</div>
                  <div className="job-shop-item-rate">
                    {formatMoney(job.rate, job.currency)}/shift
                  </div>
                  <div className="job-shop-item-desc">{job.desc}</div>
                  {!unlocked && (
                    <div className="job-shop-item-req">
                      Unlocks at {formatMoney(TIERS[job.tier].req, "dollars")}
                    </div>
                  )}
                  {isFired && (
                    <div className="job-shop-item-fired">
                      Fired — {cooldownLabel}
                    </div>
                  )}
                </div>
                <div className="job-shop-item-action" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {isActive ? (
                    <span className="job-shop-item-current">Currently working</span>
                  ) : isFired ? (
                    <button className="btn btn-switch" disabled>
                      On Cooldown
                    </button>
                  ) : (
                    <button
                      className="btn btn-switch"
                      onClick={() => handleSwitch(job.id)}
                      disabled={!unlocked}
                    >
                      {unlocked ? "Switch" : "Locked"}
                    </button>
                  )}
                  {mastered && !isActive && unlocked && !isFired && (
                    <button
                      className="btn btn-sm"
                      style={isSideHustle ? { background: "#1e4d2a", borderColor: "#2d7040", color: "#7fd89a" } : {}}
                      onClick={() => dispatch({ type: "SET_SIDE_HUSTLE", jobId: isSideHustle ? null : job.id })}
                    >
                      {isSideHustle ? "Side Hustle" : "Set Side Hustle"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="job-shop-footer" style={{ display: "flex", gap: 8 }}>
          <button
            className="btn btn-forge"
            style={{ flex: 1 }}
            onClick={() => setForgeOpen(true)}
          >
            ⚒️ Forge a Job
          </button>
          <button
            className="btn btn-forge"
            style={{ flex: 1, background: "linear-gradient(135deg, #1a3060, #2a5080)", borderColor: "#4080b0", color: "#b8d8ff" }}
            onClick={() => setDesignOpen(true)}
          >
            Design a Job
          </button>
        </div>
      </div>

      {forgeOpen && (
        <ForgeFlow dispatch={dispatch} onClose={() => setForgeOpen(false)} />
      )}
      {designOpen && (
        <DesignJobFlow
          onComplete={(job) => {
            dispatch({ type: "ADD_DISCOVERED_JOB", job });
            dispatch({ type: "SWITCH_JOB", job });
            dispatch({ type: "CLOSE_JOB_SHOP" });
            dispatch({ type: "SET_SCREEN", screen: "loading" });
            setDesignOpen(false);
          }}
          onCancel={() => setDesignOpen(false)}
        />
      )}
    </div>
  );
}
