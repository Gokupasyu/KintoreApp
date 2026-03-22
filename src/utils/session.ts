import type { WorkoutSession } from "../types";

export const upsertSessionByDate = (
  sessions: WorkoutSession[],
  nextSession: WorkoutSession
): WorkoutSession[] => {
  const idx = sessions.findIndex((s) => s.date === nextSession.date);
  if (idx === -1) return [...sessions, nextSession];
  const copied = [...sessions];
  copied[idx] = nextSession;
  return copied;
};

export const findLatestExerciseLog = (
  sessions: WorkoutSession[],
  exerciseId: string
): { date: string; comment: string } | null => {
  const sorted = [...sessions].sort((a, b) => (a.date > b.date ? -1 : 1));
  for (const session of sorted) {
    const found = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (found) {
      return { date: session.date, comment: found.comment };
    }
  }
  return null;
};
