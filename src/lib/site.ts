export const CAL_LINK =
  process.env.NEXT_PUBLIC_CAL_LINK || "james-wild-ytl64d/ai-systems-strategy-call";
export const BOOKING_URL = `https://cal.com/${CAL_LINK}`;
export const CTA = "Book a call";

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Which of `count` story beats is showing at scroll progress `p` (0 to 1). */
export const beatAt = (p: number, count: number) =>
  Math.min(count - 1, Math.floor(clamp01(p) * count));
