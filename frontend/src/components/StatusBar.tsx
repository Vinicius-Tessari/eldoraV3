interface Props {
  label: string;
  current: number;
  max: number;
  variant?: "hp" | "xp";
}

export function StatusBar({ label, current, max, variant = "hp" }: Props) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((current / max) * 100));
  const fill =
    variant === "hp"
      ? "bg-gradient-to-r from-red-900 to-eldar-hp"
      : "bg-gradient-to-r from-eldar-mystic/70 to-eldar-arcane";

  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between text-xs text-stone-400">
        <span>{label}</span>
        <span>
          {current}/{max}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full border border-white/10 bg-black/40">
        <div className={`h-full transition-all duration-500 ${fill}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
