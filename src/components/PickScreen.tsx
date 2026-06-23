import { useState } from "react";
import { JOB_ROSTER } from "../game/jobs";
import { TIERS, TIER_ORDER, isJobUnlocked, formatMoney } from "../game/constants";
import type { GameAction, GameState, Tier } from "../game/state";
import ForgeFlow from "./ForgeFlow";
import { SEASONAL_JOBS, isSeasonalActive } from "../game/seasonalContent";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

function getCooldownLabel(unlocksAt: number): string {
  const remaining = unlocksAt - Date.now();
  if (remaining <= 0) return "";
  const minutes = Math.ceil(remaining / 60000);
  return `${minutes}m`;
}

export default function PickScreen({ state, dispatch }: Props) {
  const [selectedTier, setSelectedTier] = useState<Tier>("starter");
  const [forgeOpen, setForgeOpen] = useState(false);

  const dollars = state.wallet.dollars;
  const { firedJobs } = state;

  const activeSeasonalJobs = SEASONAL_JOBS.filter(isSeasonalActive);
  const jobsInTier = [
    ...JOB_ROSTER.filter((j) => j.tier === selectedTier),
    ...activeSeasonalJobs.filter((j) => j.tier === selectedTier),
  ];

  function selectJob(jobId: string) {
    const job = [...JOB_ROSTER, ...activeSeasonalJobs].find((j) => j.id === jobId);
    if (!job) return;
    const isSeasonal = "isSeasonal" in job && job.isSeasonal;
    if (!isSeasonal && !isJobUnlocked(job.tier, dollars)) return;
    const firedUntil = firedJobs[jobId];
    if (firedUntil && Date.now() < firedUntil) return;

    dispatch({ type: "SET_ACTIVE_JOB", job });
    dispatch({ type: "SET_SCREEN", screen: "loading" });
  }

  return (
    <div className="pick-screen">
      <div className="pick-header">
        <h2 className="pick-title">Choose Your Job</h2>
        <p className="pick-subtitle">Tap a job to start your shift. Unlock higher tiers by earning more.</p>
      </div>

      {/* Tier Tabs */}
      <div className="tier-tabs">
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
              <span className="tier-tab-label">{info.label}</span>
              {!unlocked && (
                <span className="tier-tab-req">🔒 {formatMoney(info.req, "dollars")}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Job Grid */}
      <div className="job-grid">
        {jobsInTier.map((job) => {
          const isSeasonal = "isSeasonal" in job && (job as { isSeasonal?: boolean }).isSeasonal === true;
          const unlocked = isSeasonal || isJobUnlocked(job.tier, dollars);
          const tierInfo = TIERS[job.tier];
          const firedUntil = firedJobs[job.id];
          const isFired = firedUntil !== undefined && Date.now() < firedUntil;
          const cooldown = isFired ? getCooldownLabel(firedUntil) : "";

          return (
            <button
              key={job.id}
              className={`job-card ${!unlocked ? "job-card--locked" : ""} ${isFired ? "job-card--fired" : ""}`}
              style={{ "--tier-accent": tierInfo.accent } as React.CSSProperties}
              onClick={() => selectJob(job.id)}
              disabled={!unlocked || isFired}
            >
              <div className="job-card-emoji">{job.emoji}</div>
              <div className="job-card-body">
                <div className="job-card-title">
                  {job.title}
                  {isSeasonal && <span className="seasonal-badge">Limited</span>}
                </div>
                <div className="job-card-rate">
                  {formatMoney(job.rate, job.currency)}/shift
                </div>
                <div className="job-card-desc">{job.desc}</div>
              </div>
              {!unlocked && (
                <div className="job-card-lock">
                  <span>🔒</span>
                  <span className="job-card-lock-req">
                    Unlocks at {formatMoney(TIERS[job.tier].req, "dollars")}
                  </span>
                </div>
              )}
              {isFired && (
                <div className="job-card-fired">
                  <span>🚫</span>
                  <span className="job-card-fired-label">
                    Fired — {cooldown} cooldown
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Forge Button */}
      <div className="pick-footer">
        <button
          className="btn btn-forge"
          onClick={() => setForgeOpen(true)}
        >
          ⚒️ Forge a Job
        </button>
      </div>

      {forgeOpen && (
        <ForgeFlow dispatch={dispatch} onClose={() => setForgeOpen(false)} />
      )}
    </div>
  );
}
