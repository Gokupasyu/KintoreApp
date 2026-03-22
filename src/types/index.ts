export type RecordType = "weight_reps" | "reps_only" | "duration";
export type RestTimerSound = "tone_a" | "tone_b" | "tone_c";

export type ExerciseMaster = {
  id: string;
  name: string;
  category: string;
  recordType: RecordType;
  defaultRestSeconds: number;
  memo: string;
};

export type SetLog = {
  setNumber: number;
  weightKg: number | null;
  reps: number | null;
  durationSeconds: number | null;
  completed: boolean;
};

export type ExerciseLog = {
  exerciseId: string;
  exerciseName: string;
  recordType: RecordType;
  comment: string;
  sets: SetLog[];
};

export type WorkoutSession = {
  sessionId: string;
  date: string;
  startedAt: string;
  finishedAt: string;
  totalDurationSeconds: number;
  exercises: ExerciseLog[];
  isPlanned?: boolean;
  isRestDay?: boolean;
  restReason?: string;
};

export type SessionTemplate = {
  sourceDate: string;
  exercises: ExerciseLog[];
};

export type AppSettings = {
  restTimerSound: RestTimerSound;
};
