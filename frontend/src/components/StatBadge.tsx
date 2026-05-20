export function StatBadge({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-eldar-gold/25 bg-black/30 px-3 py-2 text-center">
      <div className="text-[10px] uppercase tracking-wider text-stone-400">{label}</div>
      <div className="font-semibold text-eldar-arcane">{value}</div>
    </div>
  );
}
