import { describe, expect, it } from "vitest";
import { beatAt, clamp01 } from "./site";

describe("beatAt", () => {
  it("covers every beat and never runs past the last", () => {
    expect([0, 0.25, 0.5, 0.75, 1, 2, -1].map((p) => beatAt(p, 4))).toEqual([0, 1, 2, 3, 3, 3, 0]);
  });
});
describe("clamp01", () => {
  it("bounds", () => expect([clamp01(-2), clamp01(0.4), clamp01(9)]).toEqual([0, 0.4, 1]));
});
