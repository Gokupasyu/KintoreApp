import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ExerciseCard, type ExerciseDraft } from "../components/ExerciseCard";
import { useAppContext } from "../context/AppContext";
import { useTimer } from "../hooks/useTimer";
import type { ExerciseMaster, ExerciseLog, SetLog, WorkoutSession } from "../types";
import { playRestSound } from "../utils/notifications";
import { findLatestExerciseLog } from "../utils/session";
import { getAppSettings } from "../utils/storage";
import {
  formatClock,
  formatMinutesSeconds,
  parseDurationTextToSeconds,
  secondsToDurationText,
  toLocalDateString
} from "../utils/time";

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const createDefaultSet = () => ({
  id: createId(),
  weightKg: "",
  reps: "",
  durationText: "",
  completed: false
});

const buildDraftFromMaster = (
  master: ExerciseMaster,
  sessions: WorkoutSession[]
): ExerciseDraft => {
  const latest = findLatestExerciseLog(sessions, master.id);
  return {
    exerciseId: master.id,
    exerciseName: master.name,
    exerciseCategory: master.category,
    recordType: master.recordType,
    defaultRestSeconds: master.defaultRestSeconds,
    comment: "",
    sets: [createDefaultSet()],
    previousComment: latest?.comment ?? "",
    previousDate: latest?.date ?? null
  };
};

const buildDraftsFromSession = (
  session: WorkoutSession,
  masters: ExerciseMaster[],
  sessions: WorkoutSession[]
): ExerciseDraft[] =>
  session.exercises.map((exercise) => {
    const master = masters.find((m) => m.id === exercise.exerciseId);
    const latest = findLatestExerciseLog(
      sessions.filter((s) => s.date !== session.date),
      exercise.exerciseId
    );
    const sets =
      exercise.sets.length > 0
        ? exercise.sets.map((set) => ({
            id: createId(),
            weightKg: set.weightKg === null ? "" : String(set.weightKg),
            reps: set.reps === null ? "" : String(set.reps),
            durationText: secondsToDurationText(set.durationSeconds),
            completed: set.completed ?? true
          }))
        : [createDefaultSet()];
    return {
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.exerciseName,
      exerciseCategory: master?.category ?? "その他",
      recordType: exercise.recordType,
      defaultRestSeconds: master?.defaultRestSeconds ?? 120,
      comment: exercise.comment,
      sets,
      previousComment: latest?.comment ?? exercise.comment ?? "",
      previousDate: latest?.date ?? session.date
    };
  });

const appendSetWithDefaults = (draft: ExerciseDraft) => {
  const prev = draft.sets[draft.sets.length - 1];
  if (!prev) return [...draft.sets, createDefaultSet()];
  return [
    ...draft.sets,
    {
      id: createId(),
      weightKg: draft.recordType === "weight_reps" ? prev.weightKg : "",
      reps:
        draft.recordType === "weight_reps" || draft.recordType === "reps_only"
          ? prev.reps
          : "",
      durationText: draft.recordType === "duration" ? prev.durationText : "",
      completed: false
    }
  ];
};

const Session = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { state, dispatch } = useAppContext();
  const [phase, setPhase] = useState<"select" | "active">("select");
  const [selectedCategory, setSelectedCategory] = useState("すべて");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<ExerciseDraft[]>([]);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [elapsedLiveSeconds, setElapsedLiveSeconds] = useState(0);
  const [globalOffsetSeconds, setGlobalOffsetSeconds] = useState(0);
  const [restReason, setRestReason] = useState("");
  const [showRestInput, setShowRestInput] = useState(false);
  const [activeAddExerciseId, setActiveAddExerciseId] = useState("");
  const [copiedFromDate, setCopiedFromDate] = useState<string | null>(null);
  const restTimer = useTimer({
    onComplete: () => playRestSound(getAppSettings().restTimerSound)
  });

  const today = toLocalDateString(new Date());
  const paramDate = searchParams.get("date");
  const targetDate =
    paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate) ? paramDate : today;
  const targetDateLabel = targetDate === today ? "今日" : targetDate;

  const categories = useMemo(
    () => ["すべて", ...Array.from(new Set(state.masters.map((m) => m.category)))],
    [state.masters]
  );

  const visibleMasters = useMemo(
    () =>
      selectedCategory === "すべて"
        ? state.masters
        : state.masters.filter((m) => m.category === selectedCategory),
    [selectedCategory, state.masters]
  );

  const selectedMasters = useMemo(
    () =>
      selectedIds
        .map((id) => state.masters.find((m) => m.id === id))
        .filter((m): m is ExerciseMaster => Boolean(m)),
    [selectedIds, state.masters]
  );

  useEffect(() => {
    if (!startedAt) {
      setElapsedLiveSeconds(0);
      return;
    }
    const tick = () =>
      setElapsedLiveSeconds(Math.max(0, Math.floor((Date.now() - startedAt.getTime()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const displayedTotalSeconds = Math.max(0, elapsedLiveSeconds + globalOffsetSeconds);

  const moveSelected = (id: string, direction: "up" | "down") => {
    setSelectedIds((prev) => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      if (direction === "up" && idx === 0) return prev;
      if (direction === "down" && idx === prev.length - 1) return prev;
      const copy = [...prev];
      const target = direction === "up" ? idx - 1 : idx + 1;
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const startSession = () => {
    const nextDrafts = selectedMasters.map((master) =>
      buildDraftFromMaster(master, state.sessions)
    );
    setDrafts(nextDrafts);
    setStartedAt(null);
    setElapsedLiveSeconds(0);
    setGlobalOffsetSeconds(0);
    setPhase("active");
    setCopiedFromDate(null);
  };

  useEffect(() => {
    const existing = state.sessions.find((s) => s.date === targetDate && !s.isRestDay);
    if (!existing) return;
    const nextDrafts = buildDraftsFromSession(existing, state.masters, state.sessions);
    setDrafts(nextDrafts);
    setSelectedIds(nextDrafts.map((d) => d.exerciseId));
    setPhase("active");
    setStartedAt(null);
    setElapsedLiveSeconds(0);
    setGlobalOffsetSeconds(existing.totalDurationSeconds);
    setCopiedFromDate(existing.isPlanned ? existing.date : null);
  }, [state.masters, state.sessions, targetDate]);

  useEffect(() => {
    if (phase !== "active") return;
    const options = state.masters.filter((m) => !drafts.some((d) => d.exerciseId === m.id));
    setActiveAddExerciseId(options[0]?.id ?? "");
  }, [drafts, phase, state.masters]);

  const updateDraft = (exerciseId: string, updater: (target: ExerciseDraft) => ExerciseDraft) => {
    setDrafts((prev) => prev.map((d) => (d.exerciseId === exerciseId ? updater(d) : d)));
  };

  const moveDraft = (exerciseId: string, direction: "up" | "down") => {
    setDrafts((prev) => {
      const idx = prev.findIndex((d) => d.exerciseId === exerciseId);
      if (idx === -1) return prev;
      if (direction === "up" && idx === 0) return prev;
      if (direction === "down" && idx === prev.length - 1) return prev;
      const copy = [...prev];
      const target = direction === "up" ? idx - 1 : idx + 1;
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const updateSetField = (
    exerciseId: string,
    setId: string,
    field: "weightKg" | "reps" | "durationText",
    value: string
  ) => {
    updateDraft(exerciseId, (draft) => ({
      ...draft,
      sets: draft.sets.map((set) => (set.id === setId ? { ...set, [field]: value } : set))
    }));
  };

  const toggleComplete = (exerciseId: string, setId: string, checked: boolean) => {
    const target = drafts.find((d) => d.exerciseId === exerciseId);
    if (!target) return;
    if (checked) {
      restTimer.start(target.defaultRestSeconds || 120);
      if (!startedAt) setStartedAt(new Date());
    }
    updateDraft(exerciseId, (draft) => ({
      ...draft,
      sets: draft.sets.map((set) => (set.id === setId ? { ...set, completed: checked } : set))
    }));
  };

  const toSetLog = (draft: ExerciseDraft): SetLog[] =>
    draft.sets.map((set, index) => {
      if (draft.recordType === "weight_reps") {
        return {
          setNumber: index + 1,
          weightKg: Number(set.weightKg) || null,
          reps: Number(set.reps) || null,
          durationSeconds: null,
          completed: set.completed
        };
      }
      if (draft.recordType === "reps_only") {
        return {
          setNumber: index + 1,
          weightKg: null,
          reps: Number(set.reps) || null,
          durationSeconds: null,
          completed: set.completed
        };
      }
      return {
        setNumber: index + 1,
        weightKg: null,
        reps: null,
        durationSeconds: parseDurationTextToSeconds(set.durationText),
        completed: set.completed
      };
    });

  const saveSession = () => {
    if (!window.confirm("セッションを終了して保存しますか？")) return;
    const now = new Date();
    const existingTarget = state.sessions.some((s) => s.date === targetDate);
    if (existingTarget && !window.confirm(`${targetDateLabel}の記録が上書きされます。続けますか？`))
      return;

    const exercises: ExerciseLog[] = drafts.map((d) => ({
      exerciseId: d.exerciseId,
      exerciseName: d.exerciseName,
      recordType: d.recordType,
      comment: d.comment,
      sets: toSetLog(d)
    }));

    const payload: WorkoutSession = {
      sessionId: createId(),
      date: targetDate,
      startedAt: (startedAt ?? now).toISOString(),
      finishedAt: now.toISOString(),
      totalDurationSeconds: displayedTotalSeconds,
      exercises,
      isPlanned: false,
      isRestDay: false,
      restReason: ""
    };

    dispatch({ type: "UPSERT_SESSION", payload });
    window.alert("保存しました。");
    navigate(targetDate === today ? "/" : `/history/${targetDate}`);
  };

  const savePlannedSession = () => {
    if (!window.confirm("予定として保存しますか？")) return;
    const now = new Date();
    const existingTarget = state.sessions.some((s) => s.date === targetDate);
    if (existingTarget && !window.confirm(`${targetDateLabel}の記録が上書きされます。続けますか？`))
      return;
    const exercises: ExerciseLog[] = drafts.map((d) => ({
      exerciseId: d.exerciseId,
      exerciseName: d.exerciseName,
      recordType: d.recordType,
      comment: d.comment,
      sets: toSetLog(d).map((set) => ({ ...set, completed: false }))
    }));
    dispatch({
      type: "UPSERT_SESSION",
      payload: {
        sessionId: createId(),
        date: targetDate,
        startedAt: now.toISOString(),
        finishedAt: now.toISOString(),
        totalDurationSeconds: displayedTotalSeconds,
        exercises,
        isPlanned: true,
        isRestDay: false,
        restReason: ""
      }
    });
    window.alert("予定として保存しました。");
    navigate(`/history/${targetDate}`);
  };

  const saveRestDay = () => {
    if (!restReason.trim()) {
      window.alert("休む理由を入力してください。");
      return;
    }
    if (!window.confirm(`${targetDateLabel}を休養日として保存しますか？`)) return;
    const now = new Date();
    dispatch({
      type: "UPSERT_SESSION",
      payload: {
        sessionId: createId(),
        date: targetDate,
        startedAt: now.toISOString(),
        finishedAt: now.toISOString(),
        totalDurationSeconds: 0,
        exercises: [],
        isPlanned: false,
        isRestDay: true,
        restReason: restReason.trim()
      }
    });
    window.alert("休養日を保存しました。");
    navigate(targetDate === today ? "/" : `/history/${targetDate}`);
  };

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4 pb-28">
      <h1 className="text-2xl font-bold">トレーニングセッション</h1>
      <p className="rounded bg-slate-100 p-2 text-sm text-slate-700">対象日: {targetDate}</p>

      {phase === "select" && (
        <section className="space-y-3">
          <p className="text-sm text-slate-600">
            まず部位を選んでから、{targetDateLabel}のメニューを選択してください。
          </p>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                className={`rounded px-3 py-1 text-sm ${
                  selectedCategory === category ? "bg-primary text-white" : "bg-slate-200"
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {visibleMasters.map((master) => {
              const checked = selectedIds.includes(master.id);
              return (
                <label
                  key={master.id}
                  className="flex items-center justify-between rounded border bg-white p-3"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked
                            ? [...prev, master.id]
                            : prev.filter((id) => id !== master.id)
                        )
                      }
                    />
                    {master.category}：{master.name}
                  </span>
                  {checked && (
                    <div className="flex gap-1">
                      <button
                        className="rounded bg-slate-200 px-2 py-1 text-xs"
                        onClick={(e) => {
                          e.preventDefault();
                          moveSelected(master.id, "up");
                        }}
                      >
                        ↑
                      </button>
                      <button
                        className="rounded bg-slate-200 px-2 py-1 text-xs"
                        onClick={(e) => {
                          e.preventDefault();
                          moveSelected(master.id, "down");
                        }}
                      >
                        ↓
                      </button>
                    </div>
                  )}
                </label>
              );
            })}
          </div>
          <button
            className="w-full rounded bg-primary px-4 py-3 font-semibold text-white disabled:opacity-40"
            disabled={selectedIds.length === 0}
            onClick={startSession}
          >
            セッション開始
          </button>

          <section className="rounded border border-amber-300 bg-amber-50 p-3">
            <button
              className="w-full rounded bg-amber-500 px-4 py-2 font-semibold text-white"
              onClick={() => setShowRestInput((prev) => !prev)}
            >
              {targetDateLabel === "今日" ? "今日は休みます" : "この日は休みます"}
            </button>
            {showRestInput && (
              <div className="mt-2 space-y-2">
                <textarea
                  className="h-20 w-full rounded border p-2"
                  placeholder="休む理由（例: 疲労回復、出張、睡眠不足など）"
                  value={restReason}
                  onChange={(e) => setRestReason(e.target.value)}
                />
                <button
                  className="w-full rounded bg-amber-600 px-4 py-2 font-semibold text-white"
                  onClick={saveRestDay}
                >
                  休養日として保存
                </button>
              </div>
            )}
          </section>
        </section>
      )}

      {phase === "active" && (
        <>
          {copiedFromDate && (
            <p className="rounded bg-sky-100 p-3 text-sm text-sky-900">
              コピーした予定メニューです。
            </p>
          )}
          <section className="sticky top-0 z-30 rounded border bg-white p-3 shadow">
            <div className="grid gap-2 md:grid-cols-3">
              <div className="rounded border p-2 text-center">
                <p className="text-xs text-slate-600">全体タイマー</p>
                <p className="text-xl font-bold">{formatClock(displayedTotalSeconds)}</p>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  <button
                    className="rounded bg-slate-200 px-2 py-1 text-xs"
                    onClick={() =>
                      setGlobalOffsetSeconds((prev) => Math.max(-elapsedLiveSeconds, prev - 60))
                    }
                  >
                    -1min
                  </button>
                  <button
                    className="rounded bg-slate-800 px-2 py-1 text-xs text-white"
                    onClick={() => !startedAt && setStartedAt(new Date())}
                  >
                    開始
                  </button>
                  <button
                    className="rounded bg-slate-200 px-2 py-1 text-xs"
                    onClick={() => setGlobalOffsetSeconds((prev) => prev + 60)}
                  >
                    +1min
                  </button>
                </div>
              </div>

              <div className="rounded border p-2 text-center">
                <p className="text-xs text-slate-600">インターバル</p>
                <p className="text-xl font-bold">{formatMinutesSeconds(restTimer.remainingSeconds)}</p>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  <button
                    className="rounded bg-slate-200 px-2 py-1 text-xs"
                    onClick={() => restTimer.adjustBy(-10)}
                    disabled={!restTimer.isRunning}
                  >
                    -10s
                  </button>
                  <button
                    className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
                    onClick={restTimer.stop}
                    disabled={!restTimer.isRunning}
                  >
                    スキップ
                  </button>
                  <button
                    className="rounded bg-slate-200 px-2 py-1 text-xs"
                    onClick={() => restTimer.adjustBy(10)}
                    disabled={!restTimer.isRunning}
                  >
                    +10s
                  </button>
                </div>
              </div>

              <button
                className="rounded bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"
                onClick={saveSession}
              >
                トレーニング完了
              </button>
            </div>
            {targetDate > today && (
              <button
                className="mt-2 w-full rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white"
                onClick={savePlannedSession}
              >
                予定として保存（青）
              </button>
            )}
          </section>

          <div className="space-y-4">
            {drafts.map((draft, index) => (
              <ExerciseCard
                key={draft.exerciseId}
                exercise={draft}
                canMoveUp={index > 0}
                canMoveDown={index < drafts.length - 1}
                onMove={moveDraft}
                onDeleteExercise={(exerciseId) =>
                  setDrafts((prev) => prev.filter((d) => d.exerciseId !== exerciseId))
                }
                onCommentChange={(exerciseId, value) =>
                  updateDraft(exerciseId, (next) => ({ ...next, comment: value }))
                }
                onCopyPreviousComment={(exerciseId) =>
                  updateDraft(exerciseId, (next) => ({ ...next, comment: next.previousComment }))
                }
                onSetValueChange={updateSetField}
                onToggleSetComplete={toggleComplete}
                onAddSet={(exerciseId) =>
                  updateDraft(exerciseId, (next) => ({ ...next, sets: appendSetWithDefaults(next) }))
                }
                onRemoveTailSet={(exerciseId) =>
                  updateDraft(exerciseId, (next) => ({
                    ...next,
                    sets: next.sets.length > 1 ? next.sets.slice(0, -1) : next.sets
                  }))
                }
                onDeleteSet={(exerciseId, setId) =>
                  updateDraft(exerciseId, (next) => ({
                    ...next,
                    sets:
                      next.sets.length > 1
                        ? next.sets.filter((set) => set.id !== setId)
                        : next.sets
                  }))
                }
              />
            ))}
          </div>

          <section className="rounded border border-slate-300 bg-white p-3">
            <p className="text-sm font-semibold">種目を追加</p>
            <div className="mt-2 flex gap-2">
              <select
                className="flex-1 rounded border p-2"
                value={activeAddExerciseId}
                onChange={(e) => setActiveAddExerciseId(e.target.value)}
              >
                {state.masters
                  .filter((master) => !drafts.some((draft) => draft.exerciseId === master.id))
                  .map((master) => (
                    <option key={master.id} value={master.id}>
                      {master.category}：{master.name}
                    </option>
                  ))}
              </select>
              <button
                className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
                disabled={!activeAddExerciseId}
                onClick={() => {
                  const target = state.masters.find((m) => m.id === activeAddExerciseId);
                  if (!target) return;
                  setDrafts((prev) => [...prev, buildDraftFromMaster(target, state.sessions)]);
                }}
              >
                追加
              </button>
            </div>
          </section>
        </>
      )}
    </main>
  );
};

export default Session;
