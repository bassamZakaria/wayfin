import { FINN_VIEWBOX, finnShapes } from "@wayfin/ui";

/** Shared mascot data rendered with DOM svg. Mobile renders the same data with react-native-svg. */
export const Finn = ({ size = 56, sleepy = false }: { size?: number; sleepy?: boolean }) => (
  <svg viewBox={FINN_VIEWBOX} width={size} height={(size * 96) / 120} aria-hidden="true" className={sleepy ? "opacity-80" : ""}>
    {finnShapes.map((s, i) =>
      s.kind === "circle" ? (
        <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={sleepy && i === 4 ? "transparent" : s.fill} />
      ) : (
        <path key={i} d={s.d} fill={s.fill} stroke={"stroke" in s ? s.stroke : undefined} strokeWidth={"strokeWidth" in s ? s.strokeWidth : undefined} strokeLinecap="round" />
      ),
    )}
  </svg>
);

export const FinnSays = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3">
    <Finn size={44} />
    <p className="rounded-2xl rounded-bl-sm bg-surface px-4 py-2 text-sm text-ink shadow-sm" aria-live="polite">{children}</p>
  </div>
);
