import { createInitialMasters } from "../constants/initialData";
import type { AppSettings, ExerciseMaster, SessionTemplate, WorkoutSession } from "../types";

export const STORAGE_KEYS = {
  masters: "wt_masters",
  sessions: "wt_sessions",
  sessionTemplate: "wt_session_template",
  settings: "wt_settings"
} as const;

const safeParse = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const getMasters = (): ExerciseMaster[] =>
  safeParse<ExerciseMaster[]>(localStorage.getItem(STORAGE_KEYS.masters), []);

export const saveMasters = (masters: ExerciseMaster[]): void => {
  localStorage.setItem(STORAGE_KEYS.masters, JSON.stringify(masters));
};

export const getSessions = (): WorkoutSession[] =>
  safeParse<WorkoutSession[]>(localStorage.getItem(STORAGE_KEYS.sessions), []);

export const saveSessions = (sessions: WorkoutSession[]): void => {
  localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
};

export const getSessionTemplate = (): SessionTemplate | null =>
  safeParse<SessionTemplate | null>(localStorage.getItem(STORAGE_KEYS.sessionTemplate), null);

export const saveSessionTemplate = (template: SessionTemplate): void => {
  localStorage.setItem(STORAGE_KEYS.sessionTemplate, JSON.stringify(template));
};

export const clearSessionTemplate = (): void => {
  localStorage.removeItem(STORAGE_KEYS.sessionTemplate);
};

const defaultSettings: AppSettings = {
  restTimerSound: "tone_a"
};

export const getAppSettings = (): AppSettings =>
  safeParse<AppSettings>(localStorage.getItem(STORAGE_KEYS.settings), defaultSettings);

export const saveAppSettings = (settings: AppSettings): void => {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
};

const migrateCategories = (masters: ExerciseMaster[]): ExerciseMaster[] =>
  masters.map((master) => {
    const { restTimerSound: _legacyRestTimerSound, ...withDefaults } = master as ExerciseMaster & {
      restTimerSound?: string;
    };
    if (master.category === "体幹") {
      return { ...withDefaults, category: "腹筋" };
    }
    if (master.category === "腕") {
      if (master.name.includes("トライ") || master.name.includes("プレスダウン")) {
        return { ...withDefaults, category: "三頭筋" };
      }
      return { ...withDefaults, category: "二頭筋" };
    }
    return withDefaults;
  });

export const ensureInitialData = (): ExerciseMaster[] => {
  const existing = getMasters();
  if (existing.length > 0) {
    const migrated = migrateCategories(existing);
    const changed = JSON.stringify(existing) !== JSON.stringify(migrated);
    if (changed) {
      saveMasters(migrated);
    }
    return migrated;
  }
  const initial = createInitialMasters();
  saveMasters(initial);
  saveAppSettings(getAppSettings());
  return initial;
};
