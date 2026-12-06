import type { Product } from "@/lib/products";

/** Simple original line drawings, one per product type. */
export function ProductArt({ kind }: { kind: Product["art"] }) {
  const p = { fill: "none", stroke: "var(--color-accent)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const soft = { fill: "var(--color-raised)", stroke: "var(--color-border-input)", strokeWidth: 2, strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 160 160" className="h-full w-full" role="img" aria-label={kind}>
      {kind === "cleanser" && (
        <>
          <rect x="52" y="62" width="56" height="78" rx="10" {...soft} />
          <path d="M80 62 V42 H98 M98 42 H108" {...p} />
          <rect x="68" y="76" width="24" height="22" rx="3" {...p} />
          <path d="M72 86 H88 M72 92 H84" {...p} />
        </>
      )}
      {kind === "moisturiser" && (
        <>
          <rect x="34" y="68" width="92" height="62" rx="10" {...soft} />
          <rect x="30" y="48" width="100" height="22" rx="8" {...p} />
          <path d="M52 99 Q80 84 108 99" {...p} />
        </>
      )}
      {kind === "sunscreen" && (
        <>
          <path d="M50 134 L56 52 H104 L110 134 Z" {...soft} />
          <rect x="54" y="34" width="52" height="18" rx="4" {...p} />
          <circle cx="80" cy="90" r="11" {...p} />
          <path d="M80 70 V74 M80 106 V110 M60 90 H64 M96 90 H100 M66 76 L69 79 M91 101 L94 104 M94 76 L91 79 M69 101 L66 104" {...p} />
        </>
      )}
      {kind === "bottle" && (
        <>
          <path d="M64 44 H96 V60 Q112 70 112 90 V136 Q112 144 104 144 H56 Q48 144 48 136 V90 Q48 70 64 60 Z" {...soft} />
          <rect x="64" y="30" width="32" height="14" rx="4" {...p} />
          <path d="M48 110 Q64 102 80 110 T112 110" {...p} />
        </>
      )}
      {kind === "shampoo" && (
        <>
          <rect x="30" y="60" width="44" height="80" rx="9" {...soft} />
          <rect x="34" y="46" width="36" height="14" rx="4" {...p} />
          <rect x="86" y="72" width="44" height="68" rx="9" {...soft} />
          <rect x="92" y="58" width="32" height="14" rx="4" {...p} />
          <path d="M40 92 H64 M96 100 H120" {...p} />
        </>
      )}
      {kind === "brush" && (
        <>
          <circle cx="80" cy="86" r="42" {...soft} />
          {[[64, 70], [96, 70], [80, 58], [62, 92], [98, 92], [80, 84], [72, 108], [88, 108]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} v10`} {...p} />
          ))}
        </>
      )}
      {kind === "alarm" && (
        <>
          <circle cx="80" cy="90" r="42" {...soft} />
          <path d="M80 66 V92 L96 102" {...p} />
          <path d="M44 52 Q54 40 66 44 M116 52 Q106 40 94 44" {...p} />
          <path d="M58 136 L52 148 M102 136 L108 148" {...p} />
        </>
      )}
    </svg>
  );
}
