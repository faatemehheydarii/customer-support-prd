import { cn } from "@/lib/utils";

// Small drawn product/place pictures for the demos: no outside images, so the demo never shows a broken photo.
export type ArtKind = "fridge-sbs" | "fridge" | "washer" | "stove" | "kettle" | "tv" | "suit" | "suit2" | "burger" | "pizza" | "sandwich" | "villa" | "cottage" | "hotel" | "sneaker" | "lamp" | "train";

const BG: Record<string, string> = { ink: "#2a2420", sand: "#e7dccb", lime: "#c8f560", cream: "#fbf8f3", sea: "#cfe0e6", leaf: "#d6e3bf", warm: "#f2d9bd" };

export function Art({ kind, tone = "sand", className }: { kind: ArtKind; tone?: keyof typeof BG; className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden", className)} style={{ background: BG[tone] }}>
      <svg viewBox="0 0 120 90" className="h-[82%] w-[82%]" aria-hidden>{SHAPES[kind]}</svg>
    </div>
  );
}

const ink = "#1a1714", cream = "#fbf8f3", steel = "#cfc6b8", lime = "#c8f560";
const SHAPES: Record<ArtKind, React.ReactNode> = {
  "fridge-sbs": <g><rect x="36" y="8" width="48" height="76" rx="5" fill={steel} /><rect x="38" y="10" width="21.5" height="72" rx="3" fill="#e4ddd2" /><rect x="60.5" y="10" width="21.5" height="72" rx="3" fill="#e4ddd2" /><rect x="55" y="28" width="2" height="18" rx="1" fill={ink} /><rect x="63" y="28" width="2" height="18" rx="1" fill={ink} /><rect x="42" y="16" width="12" height="9" rx="2" fill={ink} opacity=".85" /><rect x="44" y="18" width="4" height="2" rx="1" fill={lime} /></g>,
  fridge: <g><rect x="42" y="6" width="36" height="80" rx="5" fill={steel} /><rect x="44" y="8" width="32" height="26" rx="3" fill="#e4ddd2" /><rect x="44" y="36" width="32" height="48" rx="3" fill="#e4ddd2" /><rect x="70" y="14" width="2" height="12" rx="1" fill={ink} /><rect x="70" y="42" width="2" height="16" rx="1" fill={ink} /></g>,
  washer: <g><rect x="34" y="10" width="52" height="72" rx="6" fill="#e4ddd2" /><rect x="34" y="10" width="52" height="14" rx="6" fill={steel} /><circle cx="60" cy="52" r="19" fill={steel} /><circle cx="60" cy="52" r="13" fill="#9fb8c4" /><circle cx="76" cy="17" r="3" fill={ink} /></g>,
  stove: <g><rect x="24" y="34" width="72" height="22" rx="4" fill={ink} /><circle cx="42" cy="45" r="7" fill="none" stroke={steel} strokeWidth="2" /><circle cx="60" cy="45" r="5" fill="none" stroke={steel} strokeWidth="2" /><circle cx="78" cy="45" r="7" fill="none" stroke={steel} strokeWidth="2" /></g>,
  kettle: <g><path d="M40 78 L44 34 Q60 24 76 34 L80 78 Z" fill={steel} /><path d="M80 40 Q94 46 84 64" fill="none" stroke={ink} strokeWidth="4" /><path d="M44 36 L30 30" stroke={steel} strokeWidth="6" strokeLinecap="round" /><rect x="36" y="76" width="48" height="6" rx="3" fill={ink} /></g>,
  tv: <g><rect x="16" y="14" width="88" height="54" rx="4" fill={ink} /><rect x="20" y="18" width="80" height="46" rx="2" fill="#3b4a55" /><rect x="52" y="70" width="16" height="6" fill={ink} /></g>,
  suit: <g><path d="M38 20 L60 14 L82 20 L92 84 L28 84 Z" fill="#2c3440" /><path d="M60 14 L50 46 L60 84 L70 46 Z" fill={cream} /><path d="M60 30 L56 84 L64 84 Z" fill="#8a2f3a" /><path d="M48 18 L56 52 L44 40 Z M72 18 L64 52 L76 40 Z" fill="#202731" /></g>,
  suit2: <g><path d="M38 20 L60 14 L82 20 L92 84 L28 84 Z" fill="#4a4036" /><path d="M60 14 L50 46 L60 84 L70 46 Z" fill={cream} /><path d="M60 30 L56 84 L64 84 Z" fill={ink} /><path d="M48 18 L56 52 L44 40 Z M72 18 L64 52 L76 40 Z" fill="#3a3129" /></g>,
  burger: <g><path d="M26 44 Q60 4 94 44 Z" fill="#d89a4a" /><rect x="24" y="44" width="72" height="8" rx="4" fill="#6aa84f" /><rect x="26" y="52" width="68" height="10" rx="5" fill="#6b3a26" /><rect x="24" y="62" width="72" height="6" rx="3" fill="#f2c14e" /><path d="M26 68 H94 Q92 82 60 82 Q28 82 26 68 Z" fill="#d89a4a" /></g>,
  pizza: <g><circle cx="60" cy="46" r="36" fill="#e0a85a" /><circle cx="60" cy="46" r="30" fill="#e85b3a" /><circle cx="48" cy="36" r="5" fill="#8a2f3a" /><circle cx="70" cy="40" r="5" fill="#8a2f3a" /><circle cx="56" cy="58" r="5" fill="#8a2f3a" /><circle cx="74" cy="58" r="3" fill="#6aa84f" /><circle cx="42" cy="52" r="3" fill="#6aa84f" /></g>,
  sandwich: <g><path d="M20 60 L60 20 L100 60 Z" fill="#e7c27d" /><path d="M24 60 L60 26 L96 60" fill="none" stroke="#6aa84f" strokeWidth="5" /><path d="M20 60 H100 V68 H20 Z" fill="#d9a25a" /></g>,
  villa: <g><rect x="0" y="62" width="120" height="28" fill="#9fc3cf" /><path d="M0 66 Q30 60 60 66 T120 66" fill="none" stroke={cream} strokeWidth="2" /><path d="M30 34 L60 14 L90 34 Z" fill="#8a2f3a" /><rect x="34" y="34" width="52" height="28" fill={cream} /><rect x="54" y="44" width="12" height="18" fill={ink} /><rect x="40" y="40" width="8" height="8" fill="#9fc3cf" /><rect x="72" y="40" width="8" height="8" fill="#9fc3cf" /><path d="M100 60 L104 30 L108 60 Z" fill="#4f7a3a" /></g>,
  cottage: <g><path d="M0 70 Q40 50 120 64 V90 H0 Z" fill="#6f9a4e" /><path d="M10 50 L20 20 L30 50 Z M88 46 L98 16 L108 46 Z" fill="#3f6a33" /><path d="M36 40 L60 20 L84 40 Z" fill={ink} /><rect x="40" y="40" width="40" height="26" fill="#c9a77c" /><rect x="55" y="48" width="10" height="18" fill={ink} /></g>,
  hotel: <g><rect x="34" y="12" width="52" height="72" rx="2" fill={cream} /><g fill="#9fc3cf">{[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={40 + c * 15} y={18 + r * 12} width="10" height="7" />))}</g><rect x="54" y="72" width="12" height="12" fill={ink} /></g>,
  sneaker: <g><path d="M16 62 Q20 40 40 42 L58 30 Q66 44 86 48 Q104 52 104 66 L16 66 Z" fill={cream} stroke={ink} strokeWidth="2" /><rect x="14" y="64" width="92" height="8" rx="4" fill={ink} /><path d="M46 44 L60 50 M50 40 L64 46" stroke={ink} strokeWidth="2" /><path d="M74 50 Q86 52 96 58" stroke={lime} strokeWidth="4" fill="none" /></g>,
  lamp: <g><path d="M44 20 H76 L86 46 H34 Z" fill="#f2d9bd" /><rect x="58" y="46" width="4" height="30" fill={ink} /><rect x="44" y="76" width="32" height="6" rx="3" fill={ink} /></g>,
  train: <g><rect x="22" y="22" width="76" height="46" rx="10" fill="#e85b3a" /><rect x="30" y="30" width="60" height="16" rx="3" fill="#cfe0e6" /><circle cx="40" cy="58" r="4" fill={cream} /><circle cx="80" cy="58" r="4" fill={cream} /><path d="M28 74 L40 66 M92 74 L80 66" stroke={ink} strokeWidth="3" /></g>,
};
