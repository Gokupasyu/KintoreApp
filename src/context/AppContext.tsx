import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from "react";
import type { ExerciseMaster, WorkoutSession } from "../types";
import {
  ensureInitialData,
  getSessions,
  saveMasters,
  saveSessions
} from "../utils/storage";
import { upsertSessionByDate } from "../utils/session";

type AppState = {
  masters: ExerciseMaster[];
  sessions: WorkoutSession[];
};

type Action =
  | { type: "ADD_MASTER"; payload: ExerciseMaster }
  | { type: "UPDATE_MASTER"; payload: ExerciseMaster }
  | { type: "DELETE_MASTER"; payload: string }
  | { type: "DELETE_SESSION_BY_DATE"; payload: string }
  | { type: "UPSERT_SESSION"; payload: WorkoutSession };

const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case "ADD_MASTER": {
      const masters = [...state.masters, action.payload];
      saveMasters(masters);
      return { ...state, masters };
    }
    case "UPDATE_MASTER": {
      const masters = state.masters.map((m) =>
        m.id === action.payload.id ? action.payload : m
      );
      saveMasters(masters);
      return { ...state, masters };
    }
    case "DELETE_MASTER": {
      const masters = state.masters.filter((m) => m.id !== action.payload);
      saveMasters(masters);
      return { ...state, masters };
    }
    case "UPSERT_SESSION": {
      const sessions = upsertSessionByDate(state.sessions, action.payload);
      saveSessions(sessions);
      return { ...state, sessions };
    }
    case "DELETE_SESSION_BY_DATE": {
      const sessions = state.sessions.filter((s) => s.date !== action.payload);
      saveSessions(sessions);
      return { ...state, sessions };
    }
    default:
      return state;
  }
};

const initialState = (): AppState => ({
  masters: ensureInitialData(),
  sessions: getSessions()
});

type AppContextValue = {
  state: AppState;
  dispatch: Dispatch<Action>;
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used under AppProvider");
  return ctx;
};
