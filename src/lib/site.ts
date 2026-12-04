export const CAL_LINK =
  process.env.NEXT_PUBLIC_CAL_LINK || "james-wild-ytl64d/ai-systems-strategy-call";
export const BOOKING_URL = `https://cal.com/${CAL_LINK}`;
export const CTA = "Book a call";

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Which of `count` story beats is showing at scroll progress `p` (0 to 1). */
export const beatAt = (p: number, count: number) =>
  Math.min(count - 1, Math.floor(clamp01(p) * count));

/**
 * Sky clip timing (81 frames cut from the 10 s storm-to-clear clip).
 * Measured brightness: storm to frame 32, clearing 33 to 49, clear after.
 */
export const STORM_END = 30;
export const CLEAR_START = 50;
/** Scroll progress at which the storm starts to break, and at which it has cleared. */
const BREAK_AT = 0.6, CLEAR_AT = 0.78, END_AT = 0.95;

/** Which sky frame shows at scroll progress `p`: storm through the problem beats, clear as the fourth arrives. */
export const skyFrame = (p: number, last: number) => {
  const q = clamp01(p);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  if (q <= BREAK_AT) return lerp(0, STORM_END, q / BREAK_AT);
  if (q <= CLEAR_AT) return lerp(STORM_END, CLEAR_START, (q - BREAK_AT) / (CLEAR_AT - BREAK_AT));
  return lerp(CLEAR_START, last, Math.min(1, (q - CLEAR_AT) / (END_AT - CLEAR_AT)));
};
