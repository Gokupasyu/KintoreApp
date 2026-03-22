import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useAppContext } from "../context/AppContext";
import {
  buildDailyDurationSeries,
  buildMaxWeightSeries,
  buildTotalVolumeSeries,
  type StatsPoint,
  type StatsRange
} from "../utils/stats";

const ChartPanel = ({
  title,
  data,
  type,
  onDateClick
}: {
  title: string;
  data: StatsPoint[];
  type: "line" | "bar";
  onDateClick: (date: string) => void;
}) => (
  <section className="rounded border bg-white p-3">
    <h2 className="mb-2 text-lg font-semibold">{title}</h2>
    {data.length === 0 ? (
      <p className="p-6 text-center text-sm text-slate-500">対象データがありません。</p>
    ) : (
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === "line" ? (
            <LineChart
              data={data}
              onClick={(stateLike) => {
                const clicked = stateLike?.activePayload?.[0]?.payload as
                  | { date?: string }
                  | undefined;
                if (clicked?.date) onDateClick(clicked.date);
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#0f766e" strokeWidth={3} />
            </LineChart>
          ) : (
            <BarChart
              data={data}
              onClick={(stateLike) => {
                const clicked = stateLike?.activePayload?.[0]?.payload as
                  | { date?: string }
                  | undefined;
                if (clicked?.date) onDateClick(clicked.date);
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#0ea5e9" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    )}
  </section>
);

const Stats = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [exerciseId, setExerciseId] = useState(state.masters[0]?.id ?? "");
  const [range, setRange] = useState<StatsRange>("1m");

  const exercise = useMemo(
    () => state.masters.find((m) => m.id === exerciseId) ?? state.masters[0],
    [exerciseId, state.masters]
  );

  const maxWeightSeries = useMemo(
    () => (exercise ? buildMaxWeightSeries(state.sessions, exercise, range) : []),
    [exercise, range, state.sessions]
  );
  const totalVolumeSeries = useMemo(
    () => (exercise ? buildTotalVolumeSeries(state.sessions, exercise, range) : []),
    [exercise, range, state.sessions]
  );
  const dailyDurationSeries = useMemo(
    () => buildDailyDurationSeries(state.sessions, range),
    [range, state.sessions]
  );

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-2xl font-bold">統計</h1>
      {state.masters.length === 0 ? (
        <p className="rounded bg-amber-100 p-3 text-sm">先にマスタを登録してください。</p>
      ) : (
        <>
          <section className="rounded border bg-white p-3">
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <select
                className="rounded border p-2"
                value={exercise?.id ?? ""}
                onChange={(e) => setExerciseId(e.target.value)}
              >
                {state.masters.map((master) => (
                  <option key={master.id} value={master.id}>
                    {master.category}：{master.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  className={`rounded px-3 py-1 text-sm ${
                    range === "1m" ? "bg-primary text-white" : "bg-slate-200"
                  }`}
                  onClick={() => setRange("1m")}
                >
                  1ヶ月
                </button>
                <button
                  className={`rounded px-3 py-1 text-sm ${
                    range === "3m" ? "bg-primary text-white" : "bg-slate-200"
                  }`}
                  onClick={() => setRange("3m")}
                >
                  3ヶ月
                </button>
                <button
                  className={`rounded px-3 py-1 text-sm ${
                    range === "all" ? "bg-primary text-white" : "bg-slate-200"
                  }`}
                  onClick={() => setRange("all")}
                >
                  全期間
                </button>
              </div>
            </div>
          </section>

          <ChartPanel
            title="日別 全体トレーニング時間(秒)"
            data={dailyDurationSeries}
            type="bar"
            onDateClick={(date) => navigate(`/history/${date}`)}
          />
          <ChartPanel
            title={`${exercise?.name ?? ""} 最大重量(kg)`}
            data={maxWeightSeries}
            type="line"
            onDateClick={(date) => navigate(`/history/${date}`)}
          />
          <ChartPanel
            title={`${exercise?.name ?? ""} 総ボリューム(kg×rep)`}
            data={totalVolumeSeries}
            type="line"
            onDateClick={(date) => navigate(`/history/${date}`)}
          />
        </>
      )}
    </main>
  );
};

export default Stats;
