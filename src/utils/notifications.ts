import type { RestTimerSound } from "../types";

export const playRestSound = (sound: RestTimerSound) => {
  if (typeof window === "undefined") return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = sound === "tone_c" ? "triangle" : sound === "tone_b" ? "square" : "sine";
      osc.frequency.value = sound === "tone_c" ? 660 : sound === "tone_b" ? 740 : 880;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.value = 0.08;
      osc.start();
      osc.stop(ctx.currentTime + (sound === "tone_c" ? 0.35 : 0.2));
    }
  } catch {
    // noop
  }
  if (navigator.vibrate) {
    navigator.vibrate([120, 80, 120]);
  }
};
