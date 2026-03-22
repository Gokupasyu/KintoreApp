import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "../context/AppContext";
import HistoryDetail from "./HistoryDetail";
import { STORAGE_KEYS } from "../utils/storage";

describe("HistoryDetail page", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      STORAGE_KEYS.sessions,
      JSON.stringify([
        {
          sessionId: "s1",
          date: "2026-03-19",
          startedAt: "2026-03-19T10:00:00.000Z",
          finishedAt: "2026-03-19T10:30:00.000Z",
          totalDurationSeconds: 1800,
          exercises: [
            {
              exerciseId: "m1",
              exerciseName: "ベンチプレス",
              recordType: "weight_reps",
              comment: "メモ",
              sets: [
                {
                  setNumber: 1,
                  weightKg: 60,
                  reps: 10,
                  durationSeconds: null
                }
              ]
            }
          ]
        }
      ])
    );
  });

  it("copies selected date session as planned menu to chosen target date", () => {
    const confirmMock = vi.spyOn(window, "confirm").mockReturnValue(true);
    const alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/history/2026-03-19"]}>
        <AppProvider>
          <Routes>
            <Route path="/history/:date" element={<HistoryDetail />} />
            <Route path="/session" element={<div>session</div>} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("コピー先日付"), {
      target: { value: "2026-03-22" }
    });
    fireEvent.click(screen.getByRole("button", { name: "内容をコピー" }));

    const raw = localStorage.getItem(STORAGE_KEYS.sessions);
    expect(raw).not.toBeNull();
    expect(raw ?? "").toContain('"date":"2026-03-22"');
    expect(raw ?? "").toContain('"isPlanned":true');
    expect(raw ?? "").toContain('"comment":"メモ"');
    expect(raw ?? "").toContain('"weightKg":60');

    confirmMock.mockRestore();
    alertMock.mockRestore();
  });
});
