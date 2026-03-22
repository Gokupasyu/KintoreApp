import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatClock, toLocalDateString } from "../utils/time";

const formatSet = (set: {
  weightKg: number | null;
  reps: number | null;
  durationSeconds: number | null;
}) => {
  if (set.durationSeconds !== null) return `${set.durationSeconds}秒`;
  if (set.weightKg !== null && set.reps !== null) return `${set.weightKg}kg × ${set.reps}回`;
  if (set.reps !== null) return `${set.reps}回`;
  return "-";
};

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `p-${Date.now()}`;
};

const HistoryDetail = () => {
  const { date } = useParams<{ date: string }>();
  const navigate = useNavigate();
  const { state, dispatch } = useAppContext();
  const [copyTargetDate, setCopyTargetDate] = useState(toLocalDateString(new Date()));

  const session = useMemo(
    () => state.sessions.find((item) => item.date === date),
    [date, state.sessions]
  );
  const categoryMap = useMemo(
    () => new Map(state.masters.map((m) => [m.id, m.category])),
    [state.masters]
  );

  if (!date) {
    return (
      <main className="mx-auto max-w-3xl p-4">
        <p>日付が不正です。</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-3xl space-y-3 p-4">
        <p>{date} の記録はありません。</p>
        <button
          className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white"
          onClick={() => navigate(`/session?date=${date}`)}
        >
          この日に記録を入力
        </button>
        <Link to="/history" className="inline-block rounded bg-slate-200 px-3 py-2 text-sm">
          履歴へ戻る
        </Link>
      </main>
    );
  }

  const totalVolume = session.exercises.reduce((sum, exercise) => {
    return (
      sum +
      exercise.sets.reduce((inner, set) => {
        if (set.weightKg !== null && set.reps !== null) {
          return inner + set.weightKg * set.reps;
        }
        return inner;
      }, 0)
    );
  }, 0);

  const copyToDate = () => {
    if (!copyTargetDate) return;
    if (!window.confirm(`${date} のメニューを ${copyTargetDate} にコピーしますか？`)) return;
    const hasTarget = state.sessions.some((s) => s.date === copyTargetDate);
    if (hasTarget && !window.confirm(`${copyTargetDate} の記録が上書きされます。続けますか？`)) return;
    const now = new Date().toISOString();
    dispatch({
      type: "UPSERT_SESSION",
      payload: {
        sessionId: createId(),
        date: copyTargetDate,
        startedAt: now,
        finishedAt: now,
        totalDurationSeconds: 0,
        isPlanned: true,
        isRestDay: false,
        restReason: "",
        exercises: session.exercises.map((exercise) => ({
          exerciseId: exercise.exerciseId,
          exerciseName: exercise.exerciseName,
          recordType: exercise.recordType,
          comment: exercise.comment,
          sets: exercise.sets.map((set) => ({ ...set, completed: false }))
        }))
      }
    });
    window.alert(`${copyTargetDate} に内容をコピーしました。`);
    navigate(`/history/${copyTargetDate}`);
  };

  const deleteSession = () => {
    if (!window.confirm(`${date} の記録を削除しますか？`)) return;
    dispatch({ type: "DELETE_SESSION_BY_DATE", payload: date });
    navigate("/history");
  };

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{date} の記録</h1>
        <Link to="/history" className="rounded bg-slate-200 px-3 py-2 text-sm">
          戻る
        </Link>
      </div>

      {session.isRestDay ? (
        <section className="rounded border border-amber-300 bg-amber-50 p-4">
          <p className="text-lg font-semibold text-amber-900">休養日</p>
          <p className="mt-2 text-sm text-amber-800">
            理由: {session.restReason?.trim() ? session.restReason : "（未入力）"}
          </p>
        </section>
      ) : (
        <>
          {session.isPlanned && (
            <section className="rounded border border-sky-300 bg-sky-50 p-3">
              <p className="text-sm font-semibold text-sky-800">
                これは「メニュー予定」です。セッション完了で実績（緑）になります。
              </p>
            </section>
          )}
          <section className="grid gap-2 rounded border bg-white p-3 sm:grid-cols-2">
            <p className="text-sm text-slate-600">
              合計トレーニング時間: <span className="font-semibold">{formatClock(session.totalDurationSeconds)}</span>
            </p>
            <p className="text-sm text-slate-600">
              総ボリューム: <span className="font-semibold">{Math.round(totalVolume)} kg</span>
            </p>
          </section>

          <div className="space-y-3">
            {session.exercises.map((exercise) => (
              <section key={exercise.exerciseId} className="rounded border bg-white p-3">
                <h2 className="text-lg font-semibold">
                  {categoryMap.get(exercise.exerciseId) ?? "その他"}：{exercise.exerciseName}
                </h2>
                <p className="text-sm text-slate-600">タイプ: {exercise.recordType}</p>
                {exercise.comment && (
                  <p className="mt-1 rounded bg-slate-100 p-2 text-sm">{exercise.comment}</p>
                )}
                <ul className="mt-2 space-y-1 text-sm">
                  {exercise.sets.map((set) => (
                    <li
                      key={`${exercise.exerciseId}-${set.setNumber}`}
                      className="flex items-center gap-2 rounded bg-slate-50 p-2"
                    >
                      <input type="checkbox" checked={set.completed ?? true} readOnly />
                      <span>
                        {set.setNumber}セット目: {formatSet(set)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        {!session.isRestDay && (
          <div className="rounded border border-primary/40 bg-white p-2 sm:col-span-2">
            <label className="text-xs text-slate-600">コピー先日付</label>
            <div className="mt-1 flex gap-2">
              <input
                type="date"
                aria-label="コピー先日付"
                className="flex-1 rounded border p-2 text-sm"
                value={copyTargetDate}
                onChange={(e) => setCopyTargetDate(e.target.value)}
              />
              <button
                className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white"
                onClick={copyToDate}
              >
                内容をコピー
              </button>
            </div>
          </div>
        )}
        <button
          className={`rounded bg-slate-700 px-4 py-3 font-semibold text-white ${
            session.isRestDay ? "sm:col-span-2" : ""
          }`}
          onClick={() => navigate(`/session?date=${date}`)}
        >
          この日を編集
        </button>
        <button className="rounded bg-rose-600 px-4 py-3 font-semibold text-white" onClick={deleteSession}>
          記録を削除
        </button>
      </div>
    </main>
  );
};

export default HistoryDetail;
