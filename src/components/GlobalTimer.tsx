import { useEffect, useState } from "react";
import { formatClock } from "../utils/time";

type Props = {
  startedAt: Date | null;
};

export const GlobalTimer = ({ startedAt }: Props) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      setElapsedSeconds(0);
      return;
    }
    const update = () => {
      setElapsedSeconds(
        Math.max(0, Math.floor((Date.now() - startedAt.getTime()) / 1000))
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  return (
    <div className="rounded-lg bg-slate-900 p-3 text-center text-white shadow">
      <p className="text-sm opacity-90">全体タイマー</p>
      <p className="text-2xl font-bold tracking-widest" aria-live="polite">
        {formatClock(elapsedSeconds)}
      </p>
    </div>
  );
};
