import { describe, expect, it } from "vitest";
import { formatClock, parseDurationTextToSeconds } from "./time";

describe("time utils", () => {
  it("formats hh:mm:ss", () => {
    expect(formatClock(3661)).toBe("01:01:01");
  });

  it("parses MM:SS", () => {
    expect(parseDurationTextToSeconds("12:34")).toBe(754);
  });

  it("parses HH:MM:SS", () => {
    expect(parseDurationTextToSeconds("1:02:03")).toBe(3723);
  });

  it("returns null for invalid duration text", () => {
    expect(parseDurationTextToSeconds("99")).toBeNull();
  });
});
