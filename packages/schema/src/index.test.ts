import { describe, expect, test } from "bun:test";
import { computeErrorRate } from "./index";

describe("schema helpers", () => {
  test("computeErrorRate handles zero requests", () => {
    expect(computeErrorRate(0, 0)).toBe(0);
    expect(computeErrorRate(0, 3)).toBe(0);
  });

  test("computeErrorRate returns rounded ratio", () => {
    expect(computeErrorRate(100, 2)).toBe(0.02);
    expect(computeErrorRate(300, 1)).toBe(0.0033);
  });
});
