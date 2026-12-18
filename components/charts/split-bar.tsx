export interface Part {
  label: string;
  value: number;
  color: string;
}

/** The parts of one figure as a thin bar. With `of`, the empty track is the rest of the whole. */
export function SplitBar({ label, parts, of }: { label: string; parts: Part[]; of?: number }) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const rest = of === undefined ? 0 : Math.max(0, of - total);
  const spoken = `${label}: ${parts.map((p) => `${p.value} ${p.label}`).join(", ")}${of === undefined ? "" : `, of ${of}`}`;
  return (
    <span role="img" aria-label={spoken} className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-gray-100">
      {parts
        .filter((p) => p.value > 0)
        .map((p) => (
          <span key={p.label} style={{ flex: `${p.value} 0 0`, background: p.color }} />
        ))}
      {rest > 0 && <span style={{ flex: `${rest} 0 0` }} />}
    </span>
  );
}

/** A swatch, the count and its word, under a bar. */
export function Key({ color, value, label }: { color: string; value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden className="size-2 rounded-mark" style={{ background: color }} />
      <span className="tabular-nums">{value}</span> {label}
    </span>
  );
}

/** Sits above the chart it explains. */
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-mark" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
