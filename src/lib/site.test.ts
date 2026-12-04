import { describe, expect, it } from "vitest";
import { beatAt, clamp01, skyFrame, STORM_END, CLEAR_START } from "./site";

describe("beatAt", () => {
  it("covers every beat and never runs past the last", () => {
    expect([0, 0.25, 0.5, 0.75, 1, 2, -1].map((p) => beatAt(p, 4))).toEqual([0, 1, 2, 3, 3, 3, 0]);
  });
});
describe("clamp01", () => {
  it("bounds", () => expect([clamp01(-2), clamp01(0.4), clamp01(9)]).toEqual([0, 0.4, 1]));
});
describe("skyFrame", () => {
  const last = 71;
  it("keeps the storm through the first three beats", () => {
    // beat 3 ("things slip") runs to p = 0.75; the storm must hold until well into it
    expect(skyFrame(0, last)).toBe(0);
    expect(skyFrame(0.6, last)).toBeLessThanOrEqual(STORM_END);
  });
  it("is clear by the time the fourth beat shows", () => {
    expect(skyFrame(0.78, last)).toBeGreaterThanOrEqual(CLEAR_START);
  });
  it("only moves forward and ends on the last frame", () => {
    const f = Array.from({ length: 101 }, (_, i) => skyFrame(i / 100, last));
    f.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(f[i]));
    expect(skyFrame(1, last)).toBe(last);
    expect(skyFrame(2, last)).toBe(last);
  });
});
