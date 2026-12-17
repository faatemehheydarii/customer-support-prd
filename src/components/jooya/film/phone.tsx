import type { ReactNode } from "react";

/**
 * A phone in the shape of an iPhone 16 Pro (drawn, no Apple artwork): titanium band with real depth (stacked slices,
 * so a small turn shows the edge as a solid side, not a flat card on a string), side buttons on the band, black
 * bezel, Dynamic Island, and a glass sheen that moves with the turn. The screen inside is plain 2-D UI.
 */
export const PHONE = { w: 250, h: 523, r: 42, depth: 26 };
const SLICES = 14;

export function Phone({ rx, ry, children, glare = 0 }: { rx: number; ry: number; children: ReactNode; glare?: number }) {
  const { w, h, r, depth } = PHONE;
  const band = "linear-gradient(90deg,#77736d 0%,#c9c4bb 14%,#8d8881 30%,#b9b4ab 52%,#77736d 70%,#cfcac1 86%,#7d7973 100%)";
  return (
    <div className="absolute" style={{ width: w, height: h, transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
      {/* the side: slices of the titanium band from back to front */}
      {Array.from({ length: SLICES }, (_, i) => {
        const z = -depth + (i * depth) / (SLICES - 1);
        const light = 0.55 + 0.45 * Math.sin((i / (SLICES - 1)) * Math.PI);
        return <div key={i} className="absolute inset-0" style={{ borderRadius: r, transform: `translateZ(${z}px)`, background: band, filter: `brightness(${light})` }} />;
      })}
      {/* back glass */}
      <div className="absolute inset-[3px]" style={{ borderRadius: r - 3, transform: `translateZ(${-depth - 0.5}px) rotateY(180deg)`, background: "linear-gradient(160deg,#5e5a55,#3c3935)" }} />
      {/* buttons on the band, at mid depth: action + volume on the left, side button + camera control on the right */}
      {[
        { side: "l", top: 0.17, len: 0.045 }, { side: "l", top: 0.245, len: 0.075 }, { side: "l", top: 0.335, len: 0.075 },
        { side: "r", top: 0.27, len: 0.11 }, { side: "r", top: 0.62, len: 0.06, flush: true },
      ].map((b, i) => (
        <div key={i} className="absolute" style={{
          top: b.top * h, height: b.len * h, width: b.flush ? 3 : 4, [b.side === "l" ? "left" : "right"]: b.flush ? -1 : -2.5,
          borderRadius: 3, transform: `translateZ(${-depth / 2}px)`,
          background: b.flush ? "linear-gradient(90deg,#5d5a55,#8c8780)" : "linear-gradient(90deg,#6d6963,#d6d1c8 45%,#7a766f)",
          boxShadow: "0 0 0 0.5px rgba(0,0,0,.25)",
        }} />
      ))}
      {/* front: titanium lip, black bezel, screen */}
      <div className="absolute inset-0" style={{ borderRadius: r, transform: "translateZ(0.6px)", background: band, padding: 2.5, boxShadow: "inset 0 0 0 0.6px rgba(255,255,255,.35)" }}>
        <div className="relative size-full overflow-hidden bg-[#0d0c0b]" style={{ borderRadius: r - 2.5, padding: 6 }}>
          <div className="relative size-full overflow-hidden bg-[#f3ede3]" style={{ borderRadius: r - 8.5 }}>
            {children}
            {/* Dynamic Island */}
            <span className="absolute left-1/2 top-[9px] z-30 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-[#0d0c0b]" />
            {/* glass sheen: follows the turn, very soft */}
            <span aria-hidden className="pointer-events-none absolute inset-0 z-40" style={{ background: `linear-gradient(115deg, rgba(255,255,255,${0.1 + glare * 0.12}) 0%, rgba(255,255,255,0) ${34 + ry * 1.2}%, rgba(255,255,255,0) 100%)` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
