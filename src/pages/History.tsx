import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { toLocalDateString } from "../utils/time";

const dayNames = ["日", "月", "火", "水", "木", "金", "土"];

const monthLabel = (date: Date) =>
  `${date.getFullYear()}年 ${date.getMonth() + 1}月`;

const getMonthGrid = (month: Date): Array<Date | null> => {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const firstWeekday = first.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

const History = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");

  const sessionDateTypeMap = useMemo(
    () =>
      new Map(
        state.sessions.map((session) => [
          session.date,
          session.isRestDay ? "rest" : session.isPlanned ? "planned" : "training"
        ])
      ),
    [state.sessions]
  );
  const monthCells = useMemo(() => getMonthGrid(monthCursor), [monthCursor]);
  const today = toLocalDateString(new Date());

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">履歴</h1>
        <div className="flex gap-2">
          <button
            className={`rounded px-3 py-1 text-sm ${
              viewMode === "calendar" ? "bg-primary text-white" : "bg-slate-200"
            }`}
            onClick={() => setViewMode("calendar")}
          >
            カレンダー
          </button>
          <button
            className={`rounded px-3 py-1 text-sm ${
              viewMode === "list" ? "bg-primary text-white" : "bg-slate-200"
            }`}
            onClick={() => setViewMode("list")}
          >
            一覧
          </button>
          <button
            className="rounded bg-slate-200 px-3 py-1 text-sm"
            onClick={() => {
              const now = new Date();
              setMonthCursor(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
          >
            今日
          </button>
        </div>
      </div>

      {viewMode === "list" ? (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">記録一覧</h2>
          {state.sessions
            .slice()
            .sort((a, b) => (a.date > b.date ? -1 : 1))
            .map((session) => (
              <Link
                key={session.sessionId}
                to={`/history/${session.date}`}
                className="block rounded border bg-white p-3"
              >
                <p className="font-semibold">{session.date}</p>
                {session.isRestDay ? (
                  <p className="text-sm text-amber-700">休養日</p>
                ) : session.isPlanned ? (
                  <p className="text-sm text-sky-700">メニュー予定</p>
                ) : (
                  <p className="text-sm text-slate-600">{session.exercises.length}種目</p>
                )}
              </Link>
            ))}
          {state.sessions.length === 0 && (
            <p className="rounded bg-slate-100 p-3 text-sm">まだ記録がありません。</p>
          )}
        </section>
      ) : (
        <section className="rounded-lg border bg-white p-3">
          <div className="mb-3 flex items-center justify-between">
            <button
              className="rounded bg-slate-200 px-2 py-1 text-sm"
              onClick={() =>
                setMonthCursor(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                )
              }
            >
              ← 前月
            </button>
            <h2 className="font-semibold">{monthLabel(monthCursor)}</h2>
            <button
              className="rounded bg-slate-200 px-2 py-1 text-sm"
              onClick={() =>
                setMonthCursor(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                )
              }
            >
              翌月 →
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-600">
            {dayNames.map((name) => (
              <div key={name} className="py-1">
                {name}
              </div>
            ))}
            {monthCells.map((date, idx) => {
              if (!date) return <div key={`blank-${idx}`} className="h-16 rounded bg-slate-50" />;
              const isoDate = toLocalDateString(date);
              const dateType = sessionDateTypeMap.get(isoDate);
              const isToday = isoDate === today;
              return (
                <button
                  key={isoDate}
                  className={`relative h-16 rounded border text-sm ${
                    isToday ? "border-primary" : "border-slate-200"
                  } ${
                    dateType === "training"
                      ? "bg-emerald-50"
                      : dateType === "planned"
                        ? "bg-sky-50"
                      : dateType === "rest"
                        ? "bg-amber-50"
                        : "bg-white"
                  }`}
                  onClick={() => navigate(`/history/${isoDate}`)}
                >
                  {date.getDate()}
                  {dateType === "training" && (
                    <span className="absolute inset-x-0 bottom-1 text-center text-emerald-600">●</span>
                  )}
                  {dateType === "rest" && (
                    <span className="absolute inset-x-0 bottom-1 text-center text-amber-600">●</span>
                  )}
                  {dateType === "planned" && (
                    <span className="absolute inset-x-0 bottom-1 text-center text-sky-600">●</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
};

export default History;
