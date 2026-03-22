import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { AppProvider } from "../context/AppContext";
import Session from "./Session";
import { STORAGE_KEYS } from "../utils/storage";
import type { ExerciseMaster } from "../types";

const masters: ExerciseMaster[] = [
  {
    id: "m1",
    name: "ベンチプレス",
    category: "胸",
    recordType: "weight_reps",
    defaultRestSeconds: 120,
    memo: ""
  }
];

describe("Session page", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, "", "/session");
    localStorage.setItem(STORAGE_KEYS.masters, JSON.stringify(masters));
  });

  it("starts and saves a session", () => {
    const confirmMock = vi.spyOn(window, "confirm").mockReturnValue(true);
    const alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "セッション開始" }));
    fireEvent.click(screen.getByRole("button", { name: "セッション終了" }));

    const raw = localStorage.getItem(STORAGE_KEYS.sessions);
    expect(raw).not.toBeNull();
    expect(raw ?? "").toContain("ベンチプレス");

    confirmMock.mockRestore();
    alertMock.mockRestore();
  });

  it("reorders exercise cards after session start", () => {
    localStorage.setItem(
      STORAGE_KEYS.masters,
      JSON.stringify([
        ...masters,
        {
          id: "m2",
          name: "スクワット",
          category: "脚",
          recordType: "weight_reps",
          defaultRestSeconds: 120,
          memo: ""
        }
      ] satisfies ExerciseMaster[])
    );

    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    const checks = screen.getAllByRole("checkbox");
    fireEvent.click(checks[0]);
    fireEvent.click(checks[1]);
    fireEvent.click(screen.getByRole("button", { name: "セッション開始" }));

    const before = screen.getAllByRole("heading", { level: 2 }).map((e) => e.textContent);
    expect(before[0]).toContain("ベンチプレス");
    expect(before[1]).toContain("スクワット");

    fireEvent.click(screen.getByRole("button", { name: "ベンチプレスを下へ" }));

    const after = screen.getAllByRole("heading", { level: 2 }).map((e) => e.textContent);
    expect(after[0]).toContain("スクワット");
    expect(after[1]).toContain("ベンチプレス");
  });

  it("loads copied planned session with set values and comment", () => {
    localStorage.setItem(
      STORAGE_KEYS.sessions,
      JSON.stringify([
        {
          sessionId: "p1",
          date: "2026-03-21",
          startedAt: "2026-03-21T00:00:00.000Z",
          finishedAt: "2026-03-21T00:00:00.000Z",
          totalDurationSeconds: 0,
          isPlanned: true,
          exercises: [
            {
              exerciseId: "m1",
              exerciseName: "ベンチプレス",
              recordType: "weight_reps",
              comment: "コピーコメント",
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

    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    expect(screen.getByText("コピーした予定メニューです。")).toBeInTheDocument();
    expect(screen.getByDisplayValue("60")).toBeInTheDocument();
    expect(screen.getByDisplayValue("10")).toBeInTheDocument();
    expect(screen.getByDisplayValue("コピーコメント")).toBeInTheDocument();
    expect(screen.getByText("コピーコメント")).toBeInTheDocument();
  });

  it("copies previous set values when adding a set", () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "セッション開始" }));

    fireEvent.change(screen.getByPlaceholderText("kg"), { target: { value: "50" } });
    fireEvent.change(screen.getByPlaceholderText("回"), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "+ セット追加" }));

    expect(screen.getAllByDisplayValue("50").length).toBe(2);
    expect(screen.getAllByDisplayValue("8").length).toBe(2);
  });

  it("saves rest day with reason", () => {
    const confirmMock = vi.spyOn(window, "confirm").mockReturnValue(true);
    const alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "今日は休みます" }));
    fireEvent.change(screen.getByPlaceholderText(/休む理由/), {
      target: { value: "疲労回復" }
    });
    fireEvent.click(screen.getByRole("button", { name: "休養日として保存" }));

    const raw = localStorage.getItem(STORAGE_KEYS.sessions);
    expect(raw).not.toBeNull();
    expect(raw ?? "").toContain('"isRestDay":true');
    expect(raw ?? "").toContain("疲労回復");

    confirmMock.mockRestore();
    alertMock.mockRestore();
  });

  it("adds and deletes exercise during active session", () => {
    localStorage.setItem(
      STORAGE_KEYS.masters,
      JSON.stringify([
        ...masters,
        {
          id: "m2",
          name: "スクワット",
          category: "脚",
          recordType: "weight_reps",
          defaultRestSeconds: 120,
          memo: ""
        }
      ] satisfies ExerciseMaster[])
    );

    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    fireEvent.click(screen.getByRole("checkbox", { name: /ベンチプレス/ }));
    fireEvent.click(screen.getByRole("button", { name: "セッション開始" }));

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "m2" } });
    fireEvent.click(screen.getByRole("button", { name: "追加" }));
    expect(screen.getByRole("heading", { name: /スクワット/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "スクワットを削除" }));
    expect(screen.queryByRole("heading", { name: /スクワット/ })).not.toBeInTheDocument();
  });

  it("opens active editor directly when session for target date exists", () => {
    localStorage.setItem(
      STORAGE_KEYS.sessions,
      JSON.stringify([
        {
          sessionId: "t1",
          date: "2026-03-21",
          startedAt: "2026-03-21T10:00:00.000Z",
          finishedAt: "2026-03-21T10:20:00.000Z",
          totalDurationSeconds: 1200,
          exercises: [
            {
              exerciseId: "m1",
              exerciseName: "ベンチプレス",
              recordType: "weight_reps",
              comment: "",
              sets: [
                { setNumber: 1, weightKg: 70, reps: 5, durationSeconds: null }
              ]
            }
          ],
          isRestDay: false,
          restReason: ""
        }
      ])
    );

    window.history.pushState({}, "", "/session?date=2026-03-21");

    render(
      <BrowserRouter>
        <AppProvider>
          <Session />
        </AppProvider>
      </BrowserRouter>
    );

    expect(screen.queryByRole("button", { name: "セッション開始" })).not.toBeInTheDocument();
    expect(screen.getByDisplayValue("70")).toBeInTheDocument();
    expect(screen.getByDisplayValue("5")).toBeInTheDocument();
  });
});
