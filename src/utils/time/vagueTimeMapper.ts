import { VagueTimeWindow } from "../../types";

/**
 * Maps vague time phrases to specific time windows
 */
export const vagueTimeMap: Record<string, VagueTimeWindow> = {
  // Morning variations
  morning: { start: "06:00", end: "12:00" },
  "this morning": { start: "06:00", end: "12:00" },
  "early morning": { start: "05:00", end: "08:00" },
  "late morning": { start: "10:00", end: "12:00" },

  // Afternoon variations
  afternoon: { start: "12:00", end: "17:00" },
  "this afternoon": { start: "12:00", end: "17:00" },
  "early afternoon": { start: "12:00", end: "14:00" },
  "late afternoon": { start: "15:00", end: "17:00" },

  // Evening variations
  evening: { start: "17:00", end: "21:00" },
  "this evening": { start: "17:00", end: "21:00" },
  "early evening": { start: "17:00", end: "19:00" },

  // Night variations
  tonight: { start: "19:00", end: "23:59" },
  night: { start: "21:00", end: "23:59" },
  "late night": { start: "22:00", end: "23:59" },

  // General variations
  "later today": { start: "14:00", end: "20:00" },
  later: { start: "14:00", end: "20:00" },
  soon: { start: "00:00", end: "02:00" }, // Relative to current time
  "sometime today": { start: "08:00", end: "22:00" },

  // Before/after sleep variations
  "before i sleep": { start: "21:00", end: "23:30" },
  "before sleep": { start: "21:00", end: "23:30" },
  "before bed": { start: "21:00", end: "23:30" },
  bedtime: { start: "22:00", end: "23:30" },

  // Meal-based variations
  "before lunch": { start: "11:00", end: "12:00" },
  "after lunch": { start: "13:00", end: "14:30" },
  lunchtime: { start: "12:00", end: "13:00" },
  "before dinner": { start: "17:00", end: "18:30" },
  "after dinner": { start: "19:30", end: "21:00" },
  dinnertime: { start: "18:00", end: "19:30" },
  "breakfast time": { start: "07:00", end: "09:00" },
};

/**
 * Converts a time string "HH:MM" to a Date object for today
 */
export const timeStringToDate = (
  timeString: string,
  baseDate: Date = new Date()
): Date => {
  const [hours, minutes] = timeString.split(":").map(Number);
  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

/**
 * Gets the vague time window for a given phrase
 */
export const getVagueTimeWindow = (phrase: string): VagueTimeWindow | null => {
  const normalizedPhrase = phrase.toLowerCase().trim();
  return vagueTimeMap[normalizedPhrase] || null;
};

/**
 * Calculates the start and end Date objects for a vague time window on a specific date
 */
export const getVagueTimeDates = (
  phrase: string,
  baseDate: Date = new Date()
): { startTime: Date; endTime: Date } | null => {
  const window = getVagueTimeWindow(phrase);
  if (!window) return null;

  const startTime = timeStringToDate(window.start, baseDate);
  const endTime = timeStringToDate(window.end, baseDate);

  return { startTime, endTime };
};

/**
 * Gets a random time within a vague time window
 */
export const getRandomTimeInWindow = (startTime: Date, endTime: Date): Date => {
  const startMs = startTime.getTime();
  const endMs = endTime.getTime();
  const randomMs = startMs + Math.random() * (endMs - startMs);
  return new Date(randomMs);
};

/**
 * Adjusts the time window based on current time (for "later today", etc.)
 */
export const adjustWindowForCurrentTime = (
  window: VagueTimeWindow,
  currentTime: Date = new Date()
): VagueTimeWindow => {
  const currentHours = currentTime.getHours();
  const currentMinutes = currentTime.getMinutes();
  const currentTimeStr = `${String(currentHours).padStart(2, "0")}:${String(currentMinutes).padStart(2, "0")}`;

  // If current time is already past the start, adjust the start to current time + buffer
  if (currentTimeStr > window.start) {
    const newStartHours = currentHours + 1;
    const newStartStr = `${String(newStartHours).padStart(2, "0")}:00`;

    // Only adjust if new start is before end
    if (newStartStr < window.end) {
      return {
        start: newStartStr,
        end: window.end,
      };
    }
  }

  return window;
};

/**
 * Check if a vague phrase is recognized
 */
export const isValidVaguePhrase = (phrase: string): boolean => {
  return getVagueTimeWindow(phrase) !== null;
};

/**
 * Get all available vague time phrases
 */
export const getAvailableVaguePhrases = (): string[] => {
  return Object.keys(vagueTimeMap);
};
