import { useEffect, useRef, useState } from "react";

type UseTimerOptions = {
  onComplete?: () => void;
};

export const useTimer = (options: UseTimerOptions = {}) => {
  const { onComplete } = options;
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const callbackRef = useRef(onComplete);

  useEffect(() => {
    callbackRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          callbackRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isRunning]);

  const start = (seconds: number) => {
    setRemainingSeconds(Math.max(0, Math.floor(seconds)));
    setIsRunning(true);
  };

  const stop = () => {
    setIsRunning(false);
    setRemainingSeconds(0);
  };

  const adjustBy = (delta: number) => {
    setRemainingSeconds((prev) => Math.max(0, prev + delta));
  };

  return {
    remainingSeconds,
    isRunning,
    start,
    stop,
    adjustBy
  };
};
