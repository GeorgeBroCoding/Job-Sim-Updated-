import { useEffect, useRef } from "react";
import type { GameState } from "../game/state";
import { ACHIEVEMENTS } from "../game/achievements";
import { TIERS, TIER_ORDER } from "../game/constants";

interface Props {
  state: GameState;
  onClose: () => void;
}

export default function CareerCard({ state, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const lifetimeEarned = state.ledger
    .filter((e) => e.action === "action_resolved" && (e.amount ?? 0) > 0)
    .reduce((sum, e) => sum + (e.amount ?? 0), 0);

  const totalDollars = state.ledger
    .filter((e) => e.action === "action_resolved" && e.currency === "dollars" && (e.amount ?? 0) > 0)
    .reduce((sum, e) => sum + (e.amount ?? 0), 0);

  const highestTier = (() => {
    for (let i = TIER_ORDER.length - 1; i >= 0; i--) {
      if (totalDollars >= TIERS[TIER_ORDER[i]].req) return TIERS[TIER_ORDER[i]].label;
    }
    return "Starter";
  })();

  const recentAchievements = [...state.achievementsUnlocked]
    .sort((a, b) => b.unlockedAt - a.unlockedAt)
    .slice(0, 3)
    .map((u) => ACHIEVEMENTS.find((a) => a.id === u.id))
    .filter(Boolean);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 480, H = 280;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = "#0d0f14";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#3f7fd1";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    ctx.fillStyle = "#e8e0d0";
    ctx.font = "bold 22px monospace";
    ctx.fillText("📊 Job Sim — Career Card", 20, 40);

    ctx.fillStyle = "#aaa";
    ctx.font = "14px monospace";
    ctx.fillText(`Active Job: ${state.activeJob?.emoji ?? ""} ${state.activeJob?.title ?? "None"}`, 20, 72);
    ctx.fillText(`Lifetime Earned: $${lifetimeEarned.toLocaleString()}`, 20, 96);
    ctx.fillText(`Highest Tier: ${highestTier}`, 20, 120);
    ctx.fillText(`Daily Streak: 🔥 ${state.streak.count}`, 20, 144);

    if (recentAchievements.length > 0) {
      ctx.fillStyle = "#d4a13d";
      ctx.font = "13px monospace";
      ctx.fillText("Recent Achievements:", 20, 172);
      recentAchievements.forEach((a, i) => {
        if (a) ctx.fillText(`  ${a.emoji} ${a.title}`, 20, 192 + i * 20);
      });
    }

    ctx.fillStyle = "#555";
    ctx.font = "11px monospace";
    ctx.fillText("Job Sim — career simulation", 20, H - 12);
  }, [state, lifetimeEarned, highestTier, recentAchievements]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "career-card.png";
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal career-card-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">📤 Career Card</h2>
          <button className="btn btn-icon" onClick={onClose}>✕</button>
        </div>
        <canvas ref={canvasRef} style={{ display: "block", margin: "0 auto", borderRadius: 8, maxWidth: "100%" }} />
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={handleDownload}>
          ⬇ Download Card
        </button>
      </div>
    </div>
  );
}
