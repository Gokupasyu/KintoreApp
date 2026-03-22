import type { ExerciseMaster, WorkoutSession } from "../types";

export type StatsRange = "1m" | "3m" | "all";

export type StatsPoint = {
  date: string;
  value: number;
};

const inRange = (date: string, range: StatsRange): boolean => {
  if (range === "all") return true;
  const day = new Date(`${date}T00:00:00`);
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const threshold = new Date(base);
  threshold.setMonth(threshold.getMonth() - (range === "1m" ? 1 : 3));
  return day >= threshold;
};

const exerciseOf = (session: WorkoutSession, exerciseId: string) =>
  session.exercises.find((e) => e.exerciseId === exerciseId);

const sorted = (points: StatsPoint[]) =>
  points.sort((a, b) => (a.date > b.date ? 1 : -1));

const completedOnly = <T extends { completed: boolean }>(sets: T[]) =>
  sets.filter((set) => set.completed ?? true);

export const buildMaxWeightSeries = (
  sessions: WorkoutSession[],
  exercise: ExerciseMaster,
  range: StatsRange
): StatsPoint[] =>
  sorted(
    sessions
      .filter((s) => !s.isRestDay && !s.isPlanned)
      .filter((s) => inRange(s.date, range))
      .map((s) => {
        const ex = exerciseOf(s, exercise.id);
        const value = ex
          ? Math.max(0, ...completedOnly(ex.sets).map((set) => set.weightKg ?? 0))
          : 0;
        return { date: s.date, value };
      })
      .filter((p) => p.value > 0)
  );

export const buildTotalVolumeSeries = (
  sessions: WorkoutSession[],
  exercise: ExerciseMaster,
  range: StatsRange
): StatsPoint[] =>
  sorted(
    sessions
      .filter((s) => !s.isRestDay && !s.isPlanned)
      .filter((s) => inRange(s.date, range))
      .map((s) => {
        const ex = exerciseOf(s, exercise.id);
        const value = ex
          ? completedOnly(ex.sets).reduce((sum, set) => {
              if (set.weightKg === null || set.reps === null) return sum;
              return sum + set.weightKg * set.reps;
            }, 0)
          : 0;
        return { date: s.date, value };
      })
      .filter((p) => p.value > 0)
  );

export const buildDailyDurationSeries = (
  sessions: WorkoutSession[],
  range: StatsRange
): StatsPoint[] =>
  sorted(
    sessions
      .filter((s) => !s.isRestDay && !s.isPlanned)
      .filter((s) => inRange(s.date, range))
      .map((s) => ({ date: s.date, value: s.totalDurationSeconds }))
  );
