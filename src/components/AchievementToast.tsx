import { useEffect, useState } from "react";

interface Props {
  title: string;
  emoji: string;
  onDismiss: () => void;
}

export default function AchievementToast({ title, emoji, onDismiss }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(false), 3600);
    const t2 = setTimeout(onDismiss, 4000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onDismiss]);

  return (
    <div className={`achievement-toast ${visible ? "achievement-toast--visible" : "achievement-toast--hidden"}`}>
      <span className="achievement-toast-emoji">{emoji}</span>
      <div className="achievement-toast-text">
        <div className="achievement-toast-label">Achievement Unlocked</div>
        <div className="achievement-toast-title">{title}</div>
      </div>
    </div>
  );
}
