import type { RecordType } from "../types";
import { formatShortDateJa } from "../utils/time";

export type ExerciseDraftSet = {
  id: string;
  weightKg: string;
  reps: string;
  durationText: string;
  completed: boolean;
};

export type ExerciseDraft = {
  exerciseId: string;
  exerciseName: string;
  exerciseCategory: string;
  recordType: RecordType;
  defaultRestSeconds: number;
  comment: string;
  sets: ExerciseDraftSet[];
  previousComment: string;
  previousDate: string | null;
};

type Props = {
  exercise: ExerciseDraft;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (exerciseId: string, direction: "up" | "down") => void;
  onDeleteExercise: (exerciseId: string) => void;
  onCommentChange: (exerciseId: string, value: string) => void;
  onCopyPreviousComment: (exerciseId: string) => void;
  onSetValueChange: (
    exerciseId: string,
    setId: string,
    field: "weightKg" | "reps" | "durationText",
    value: string
  ) => void;
  onToggleSetComplete: (exerciseId: string, setId: string, checked: boolean) => void;
  onAddSet: (exerciseId: string) => void;
  onRemoveTailSet: (exerciseId: string) => void;
  onDeleteSet: (exerciseId: string, setId: string) => void;
};

export const ExerciseCard = ({
  exercise,
  canMoveUp,
  canMoveDown,
  onMove,
  onDeleteExercise,
  onCommentChange,
  onCopyPreviousComment,
  onSetValueChange,
  onToggleSetComplete,
  onAddSet,
  onRemoveTailSet,
  onDeleteSet
}: Props) => (
  <section className="rounded-lg border border-slate-300 bg-white p-3 shadow-sm sm:p-4">
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-base font-bold break-words sm:text-lg">
        {exercise.exerciseCategory}：{exercise.exerciseName}
      </h2>
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className="rounded bg-slate-200 px-2 py-1 text-xs disabled:opacity-40"
          onClick={() => onMove(exercise.exerciseId, "up")}
          disabled={!canMoveUp}
          aria-label={`${exercise.exerciseName}を上へ`}
        >
          ↑
        </button>
        <button
          type="button"
          className="rounded bg-slate-200 px-2 py-1 text-xs disabled:opacity-40"
          onClick={() => onMove(exercise.exerciseId, "down")}
          disabled={!canMoveDown}
          aria-label={`${exercise.exerciseName}を下へ`}
        >
          ↓
        </button>
        <button
          type="button"
          className="rounded bg-rose-100 px-2 py-1 text-xs text-rose-700"
          onClick={() => onDeleteExercise(exercise.exerciseId)}
          aria-label={`${exercise.exerciseName}を削除`}
        >
          種目削除
        </button>
      </div>
    </div>
    <p className="mt-1 text-sm text-slate-600">
      前回の記録：
      {exercise.previousDate ? formatShortDateJa(exercise.previousDate) : "なし"}
    </p>
    <button
      type="button"
      className="mt-1 w-full rounded bg-slate-100 p-2 text-left text-sm text-slate-500"
      onClick={() => onCopyPreviousComment(exercise.exerciseId)}
    >
      {exercise.previousComment || "前回コメントなし（タップでコピー）"}
    </button>

    <div className="mt-4 space-y-2">
      <div className="grid grid-cols-[32px_minmax(0,1fr)_minmax(0,1fr)_24px_24px] items-center gap-2 px-1 text-[11px] font-semibold text-slate-600 sm:grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_28px_28px] sm:text-xs">
        <span>セット</span>
        {exercise.recordType === "weight_reps" && (
          <>
            <span>重量(kg)</span>
            <span>回数</span>
          </>
        )}
        {exercise.recordType === "reps_only" && <span className="col-span-2">回数</span>}
        {exercise.recordType === "duration" && <span className="col-span-2">時間</span>}
        <span className="text-center">完了</span>
        <span className="text-center">削除</span>
      </div>
      {exercise.sets.map((set, index) => (
        <div
          key={set.id}
          className={`grid grid-cols-[32px_minmax(0,1fr)_minmax(0,1fr)_24px_24px] items-center gap-2 rounded sm:grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_28px_28px] ${
            set.completed ? "bg-emerald-50" : ""
          }`}
        >
          <span className="text-sm font-semibold">{index + 1}</span>
          {exercise.recordType === "weight_reps" && (
            <>
              <input
                className="w-full min-w-0 rounded border px-2 py-1 text-sm"
                inputMode="decimal"
                placeholder="kg"
                value={set.weightKg}
                onChange={(e) =>
                  onSetValueChange(exercise.exerciseId, set.id, "weightKg", e.target.value)
                }
              />
              <input
                className="w-full min-w-0 rounded border px-2 py-1 text-sm"
                inputMode="numeric"
                placeholder="回"
                value={set.reps}
                onChange={(e) =>
                  onSetValueChange(exercise.exerciseId, set.id, "reps", e.target.value)
                }
              />
            </>
          )}
          {exercise.recordType === "reps_only" && (
            <>
              <input
                className="col-span-2 w-full min-w-0 rounded border px-2 py-1 text-sm"
                inputMode="numeric"
                placeholder="回"
                value={set.reps}
                onChange={(e) =>
                  onSetValueChange(exercise.exerciseId, set.id, "reps", e.target.value)
                }
              />
            </>
          )}
          {exercise.recordType === "duration" && (
            <>
              <input
                className="col-span-2 w-full min-w-0 rounded border px-2 py-1 text-sm"
                placeholder="MM:SS"
                value={set.durationText}
                onChange={(e) =>
                  onSetValueChange(exercise.exerciseId, set.id, "durationText", e.target.value)
                }
              />
            </>
          )}
          <input
            type="checkbox"
            className="h-4 w-4 justify-self-center sm:h-4 sm:w-4"
            checked={set.completed}
            onChange={(e) =>
              onToggleSetComplete(exercise.exerciseId, set.id, e.target.checked)
            }
            aria-label={`${exercise.exerciseName} ${index + 1}セット目 完了`}
          />
          <button
            className="rounded bg-slate-200 px-1 py-1 text-xs"
            onClick={() => onDeleteSet(exercise.exerciseId, set.id)}
            disabled={exercise.sets.length <= 1}
          >
            🗑
          </button>
        </div>
      ))}
    </div>

    <textarea
      className="mt-3 h-24 w-full rounded border p-2"
      placeholder="コメント"
      value={exercise.comment}
      onChange={(e) => onCommentChange(exercise.exerciseId, e.target.value)}
    />
    <div className="mt-2 flex justify-between">
      <button
        className="rounded bg-slate-200 px-3 py-1 text-sm"
        onClick={() => onRemoveTailSet(exercise.exerciseId)}
        disabled={exercise.sets.length <= 1}
      >
        - セット削除
      </button>
      <button
        className="rounded bg-primary px-3 py-1 text-sm text-white"
        onClick={() => onAddSet(exercise.exerciseId)}
      >
        + セット追加
      </button>
    </div>
  </section>
);
