export const formatClock = (seconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const h = Math.floor(safeSeconds / 3600);
  const m = Math.floor((safeSeconds % 3600) / 60);
  const s = safeSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export const formatMinutesSeconds = (seconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safeSeconds / 60);
  const s = safeSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

export const parseDurationTextToSeconds = (value: string): number | null => {
  const text = value.trim();
  if (!text) return null;
  const mmss = /^(\d{1,2}):([0-5]\d)$/;
  const hhmmss = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/;
  if (hhmmss.test(text)) {
    const [, h, m, s] = text.match(hhmmss)!;
    return Number(h) * 3600 + Number(m) * 60 + Number(s);
  }
  if (mmss.test(text)) {
    const [, m, s] = text.match(mmss)!;
    return Number(m) * 60 + Number(s);
  }
  return null;
};

export const secondsToDurationText = (value: number | null): string => {
  if (value === null || Number.isNaN(value)) return "";
  const safe = Math.max(0, Math.floor(value));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export const toLocalDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const formatShortDateJa = (isoDate: string): string => {
  const date = new Date(`${isoDate}T00:00:00`);
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const weekday = ["日", "月", "火", "水", "木", "金", "土"][date.getDay()];
  return `${yy}-${mm}-${dd} ${weekday}`;
};
