import { useEffect, useRef } from "react";
import type { GameAction, GameState, PlayerAppearance } from "../game/state";

interface Props {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const SKIN_TONES = ["#f5d0a9","#e8b07a","#c8804a","#8b4513","#5c2a0e","#ffe0c0"];
const OUTFIT_COLORS = ["#2a4a7a","#7a2a2a","#2a7a2a","#5a2a7a","#1a1a1a","#e0e0e0","#c8a020","#2a7a6a"];
const OUTFIT_STYLES: PlayerAppearance["outfitStyle"][] = ["casual","formal","rugged","fantasy-robes","armor"];
const ACCESSORIES: PlayerAppearance["accessory"][] = ["none","glasses","hat","bandana","cape"];

function drawFigure(canvas: HTMLCanvasElement, appearance: PlayerAppearance) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0d0f14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const { skinTone, outfitColor, accessory } = appearance;

  // Head
  ctx.beginPath();
  ctx.arc(cx, 60, 28, 0, Math.PI * 2);
  ctx.fillStyle = skinTone;
  ctx.fill();

  // Torso
  ctx.fillStyle = outfitColor;
  ctx.fillRect(cx - 28, 95, 56, 70);

  // Arms
  ctx.fillRect(cx - 52, 95, 22, 55);
  ctx.fillRect(cx + 30, 95, 22, 55);

  // Legs
  ctx.fillStyle = "#333";
  ctx.fillRect(cx - 24, 168, 20, 60);
  ctx.fillRect(cx + 4, 168, 20, 60);

  // Accessory
  ctx.fillStyle = "#e8e0d0";
  ctx.font = "22px serif";
  ctx.textAlign = "center";
  if (accessory === "glasses") ctx.fillText("👓", cx, 68);
  else if (accessory === "hat") ctx.fillText("🎩", cx, 30);
  else if (accessory === "bandana") { ctx.fillStyle = "#c04030"; ctx.fillRect(cx - 18, 70, 36, 10); }
  else if (accessory === "cape") {
    ctx.fillStyle = "#7a0a0a";
    ctx.beginPath();
    ctx.moveTo(cx - 26, 95);
    ctx.lineTo(cx - 46, 230);
    ctx.lineTo(cx + 46, 230);
    ctx.lineTo(cx + 26, 95);
    ctx.fill();
  }
}

export default function CustomizationPanel({ state, dispatch }: Props) {
  const { appearance } = state;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) drawFigure(canvasRef.current, appearance);
  }, [appearance]);

  const update = (patch: Partial<PlayerAppearance>) =>
    dispatch({ type: "UPDATE_APPEARANCE", appearance: patch });

  return (
    <div className="modal-overlay" onClick={() => dispatch({ type: "CLOSE_CUSTOMIZATION" })}>
      <div className="modal customization-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">🎨 Customize</h2>
          <button className="btn btn-icon" onClick={() => dispatch({ type: "CLOSE_CUSTOMIZATION" })}>✕</button>
        </div>

        <canvas ref={canvasRef} width={200} height={240} className="customization-preview" />

        <div className="customization-section">
          <div className="customization-label">Skin Tone</div>
          <div className="swatch-row">
            {SKIN_TONES.map(c => (
              <button key={c} className={`swatch${appearance.skinTone === c ? " swatch--active" : ""}`}
                style={{ background: c }} onClick={() => update({ skinTone: c })} aria-label={c} />
            ))}
          </div>
        </div>

        <div className="customization-section">
          <div className="customization-label">Outfit Color</div>
          <div className="swatch-row">
            {OUTFIT_COLORS.map(c => (
              <button key={c} className={`swatch${appearance.outfitColor === c ? " swatch--active" : ""}`}
                style={{ background: c }} onClick={() => update({ outfitColor: c })} aria-label={c} />
            ))}
          </div>
        </div>

        <div className="customization-section">
          <div className="customization-label">Outfit Style</div>
          <div className="style-btn-row">
            {OUTFIT_STYLES.map(s => (
              <button key={s} className={`btn btn-small${appearance.outfitStyle === s ? " btn-active" : ""}`}
                onClick={() => update({ outfitStyle: s })}>
                {s.charAt(0).toUpperCase() + s.slice(1).replace("-", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="customization-section">
          <div className="customization-label">Accessory</div>
          <div className="style-btn-row">
            {ACCESSORIES.map(a => (
              <button key={a} className={`btn btn-small${appearance.accessory === a ? " btn-active" : ""}`}
                onClick={() => update({ accessory: a })}>
                {a.charAt(0).toUpperCase() + a.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
