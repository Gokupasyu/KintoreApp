import { describe, expect, it, beforeEach } from "vitest";
import {
  clearSessionTemplate,
  STORAGE_KEYS,
  ensureInitialData,
  getMasters,
  getSessionTemplate,
  saveMasters,
  saveSessionTemplate,
  saveSessions
} from "./storage";

describe("storage utils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("seeds initial masters when empty", () => {
    const masters = ensureInitialData();
    expect(masters.length).toBeGreaterThan(0);
    expect(getMasters().length).toBe(masters.length);
  });

  it("stores sessions in localStorage", () => {
    saveSessions([
      {
        sessionId: "abc",
        date: "2026-03-21",
        startedAt: "2026-03-21T10:00:00.000Z",
        finishedAt: "2026-03-21T10:10:00.000Z",
        totalDurationSeconds: 600,
        exercises: []
      }
    ]);
    const raw = localStorage.getItem(STORAGE_KEYS.sessions);
    expect(raw).not.toBeNull();
    expect(raw ?? "").toContain('"sessionId":"abc"');
  });

  it("migrates old categories to the new split", () => {
    saveMasters([
      {
        id: "x1",
        name: "アームカール",
        category: "腕",
        recordType: "weight_reps",
        defaultRestSeconds: 120,
        memo: ""
      },
      {
        id: "x2",
        name: "プランク",
        category: "体幹",
        recordType: "duration",
        defaultRestSeconds: 120,
        memo: ""
      }
    ]);

    const migrated = ensureInitialData();
    expect(migrated.find((m) => m.id === "x1")?.category).toBe("二頭筋");
    expect(migrated.find((m) => m.id === "x2")?.category).toBe("腹筋");
  });

  it("persists and clears session template", () => {
    saveSessionTemplate({
      sourceDate: "2026-03-19",
      exercises: []
    });
    expect(getSessionTemplate()?.sourceDate).toBe("2026-03-19");
    clearSessionTemplate();
    expect(getSessionTemplate()).toBeNull();
  });
});
