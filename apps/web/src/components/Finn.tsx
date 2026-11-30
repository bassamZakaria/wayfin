import { Box, Paper, Stack } from "@mui/material";
import type { ReactNode } from "react";
import { FINN_VIEWBOX, FinnShapeKind, finnShapes } from "@wayfin/ui";

const SLEEPY_PUPIL = 4;

export const Finn = ({ size = 56, sleepy = false }: { size?: number; sleepy?: boolean }) => (
  <svg viewBox={FINN_VIEWBOX} width={size} height={(size * 96) / 120} aria-hidden="true" style={{ flex: "none" }}>
    {finnShapes.map((s, i) =>
      s.kind === FinnShapeKind.Circle ? (
        <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={sleepy && i === SLEEPY_PUPIL ? "transparent" : s.fill} />
      ) : (
        <path key={i} d={s.d} fill={s.fill} stroke={"stroke" in s ? s.stroke : undefined} strokeWidth={"strokeWidth" in s ? s.strokeWidth : undefined} strokeLinecap="round" />
      ),
    )}
  </svg>
);

export const FinnSays = ({ children, id }: { children: ReactNode; id?: string }) => (
  <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-end" }}>
    <Finn size={44} />
    <Paper variant="outlined" sx={{ px: 2, py: 1, borderEndStartRadius: "4px" }}>
      <Box component="p" id={id} aria-live="polite" sx={{ m: 0, fontSize: 14 }}>{children}</Box>
    </Paper>
  </Stack>
);
