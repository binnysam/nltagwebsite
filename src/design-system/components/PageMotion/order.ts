import type { CSSProperties } from "react";

/** Place in a staggered group: later items start a little later (`--motion-stagger`). */
export const order = (n: number) => ({ "--order": n }) as CSSProperties;
