import { formatMinutesSeconds } from "../utils/time";

type Props = {
  remainingSeconds: number;
  isRunning: boolean;
  onAdjust: (delta: number) => void;
  onSkip: () => void;
};

export const RestTimer = ({
  remainingSeconds,
  isRunning,
  onAdjust,
  onSkip
}: Props) => {
  if (!isRunning) return null;

  return (
    <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-300 bg-white p-4 shadow-2xl">
      <div className="mx-auto max-w-2xl">
        <p className="text-center text-sm font-medium text-slate-600">🔔 休憩タイマー</p>
        <p
          className="py-2 text-center text-4xl font-bold text-primary"
          aria-live="assertive"
        >
          {formatMinutesSeconds(remainingSeconds)}
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            className="rounded bg-slate-200 px-3 py-2 text-sm font-medium"
            onClick={() => onAdjust(-10)}
          >
            -10s
          </button>
          <button
            className="rounded bg-amber-500 px-3 py-2 text-sm font-medium text-white"
            onClick={onSkip}
          >
            スキップ
          </button>
          <button
            className="rounded bg-slate-200 px-3 py-2 text-sm font-medium"
            onClick={() => onAdjust(10)}
          >
            +10s
          </button>
        </div>
      </div>
    </aside>
  );
};
