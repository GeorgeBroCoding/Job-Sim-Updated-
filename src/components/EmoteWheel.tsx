const EMOTES = [
  { label: "Wave", emoji: "👋" },
  { label: "Thumbs Up", emoji: "👍" },
  { label: "Facepalm", emoji: "🤦" },
  { label: "Flex", emoji: "💪" },
  { label: "Shrug", emoji: "🤷" },
  { label: "Laugh", emoji: "😂" },
  { label: "Clap", emoji: "👏" },
  { label: "Peace", emoji: "✌️" },
];

interface Props {
  onSelect: (emote: { label: string; emoji: string }) => void;
  onClose: () => void;
}

export default function EmoteWheel({ onSelect, onClose }: Props) {
  const radius = 88;

  return (
    <div className="emote-overlay" onClick={onClose}>
      <div className="emote-wheel" onClick={(e) => e.stopPropagation()}>
        {EMOTES.map((e, i) => {
          const angle = (i / EMOTES.length) * 2 * Math.PI - Math.PI / 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <button
              key={e.label}
              className="emote-btn"
              style={{
                position: "absolute",
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: "translate(-50%, -50%)",
              }}
              title={e.label}
              onClick={() => { onSelect(e); onClose(); }}
            >
              {e.emoji}
            </button>
          );
        })}
        <button className="emote-center-close" onClick={onClose}>✕</button>
      </div>
    </div>
  );
}
