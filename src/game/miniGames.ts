export type MiniGameType = "reflexTap" | "rhythmTap" | "holdRelease" | "aimTap" | "sequenceTap";

export interface MiniGameSpec {
  type: MiniGameType;
  params: Record<string, number>;
  promptLabel: string;
}

export type MiniGameTier = "great" | "okay" | "poor";

export function bucketResult(spec: MiniGameSpec, rawValue: number): MiniGameTier {
  switch (spec.type) {
    case "reflexTap":
      return rawValue < 300 ? "great" : rawValue < 700 ? "okay" : "poor";
    case "rhythmTap":
      return rawValue > 0.8 ? "great" : rawValue > 0.4 ? "okay" : "poor";
    case "holdRelease":
      return rawValue < (spec.params.toleranceMs ?? 500) * 0.3
        ? "great"
        : rawValue < (spec.params.toleranceMs ?? 500)
        ? "okay"
        : "poor";
    case "aimTap":
      return rawValue >= 1 ? "great" : rawValue >= 0.5 ? "okay" : "poor";
    case "sequenceTap":
      return rawValue === 1 ? "great" : rawValue >= 0.5 ? "okay" : "poor";
    default:
      return "okay";
  }
}

export function isValidMiniGameSpec(obj: unknown): obj is MiniGameSpec {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  const validTypes: MiniGameType[] = ["reflexTap", "rhythmTap", "holdRelease", "aimTap", "sequenceTap"];
  if (!validTypes.includes(o.type as MiniGameType)) return false;
  if (typeof o.params !== "object" || o.params === null) return false;
  if (typeof o.promptLabel !== "string") return false;
  return true;
}
