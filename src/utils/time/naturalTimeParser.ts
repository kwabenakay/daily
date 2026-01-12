import { ParsedTime } from "../../types";
import {
  getVagueTimeDates,
  isValidVaguePhrase,
  timeStringToDate,
} from "./vagueTimeMapper";

/**
 * Parses natural language time expressions into structured time data
 */
export const parseNaturalTime = (
  input: string,
  baseDate: Date = new Date()
): ParsedTime | null => {
  const normalizedInput = input.toLowerCase().trim();

  // Try to parse exact time patterns first
  const exactTimeResult = parseExactTime(normalizedInput, baseDate);
  if (exactTimeResult) {
    return exactTimeResult;
  }

  // Try to parse relative time patterns (e.g., "in 2 hours")
  const relativeTimeResult = parseRelativeTime(normalizedInput, baseDate);
  if (relativeTimeResult) {
    return relativeTimeResult;
  }

  // Try to parse vague time patterns
  const vagueTimeResult = parseVagueTime(normalizedInput, baseDate);
  if (vagueTimeResult) {
    return vagueTimeResult;
  }

  return null;
};

/**
 * Parses exact time expressions like "3:00 PM", "15:00", "3pm"
 */
const parseExactTime = (input: string, baseDate: Date): ParsedTime | null => {
  // Pattern for 12-hour format with AM/PM: "3:00 PM", "3:30pm", "3 pm"
  const twelveHourPattern = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i;
  const twelveHourMatch = input.match(twelveHourPattern);

  if (twelveHourMatch) {
    let hours = parseInt(twelveHourMatch[1], 10);
    const minutes = parseInt(twelveHourMatch[2] || "0", 10);
    const meridiem = twelveHourMatch[3].toLowerCase();

    if (meridiem === "pm" && hours !== 12) {
      hours += 12;
    } else if (meridiem === "am" && hours === 12) {
      hours = 0;
    }

    const exactTime = new Date(baseDate);
    exactTime.setHours(hours, minutes, 0, 0);

    return {
      type: "exact",
      exactTime,
    };
  }

  // Pattern for 24-hour format: "15:00", "9:30"
  const twentyFourHourPattern = /^(\d{1,2}):(\d{2})$/;
  const twentyFourHourMatch = input.match(twentyFourHourPattern);

  if (twentyFourHourMatch) {
    const hours = parseInt(twentyFourHourMatch[1], 10);
    const minutes = parseInt(twentyFourHourMatch[2], 10);

    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      const exactTime = new Date(baseDate);
      exactTime.setHours(hours, minutes, 0, 0);

      return {
        type: "exact",
        exactTime,
      };
    }
  }

  // Pattern for "at X" phrases: "at 3", "at 3pm", "at 15:00"
  const atPattern = /^at\s+(.+)$/i;
  const atMatch = input.match(atPattern);

  if (atMatch) {
    return parseExactTime(atMatch[1].trim(), baseDate);
  }

  return null;
};

/**
 * Parses relative time expressions like "in 2 hours", "in 30 minutes"
 */
const parseRelativeTime = (
  input: string,
  baseDate: Date
): ParsedTime | null => {
  // Pattern for "in X hours/minutes"
  const inPattern =
    /^in\s+(?:the\s+next\s+)?(\d+)\s*(hours?|minutes?|mins?|hrs?)$/i;
  const inMatch = input.match(inPattern);

  if (inMatch) {
    const amount = parseInt(inMatch[1], 10);
    const unit = inMatch[2].toLowerCase();

    const exactTime = new Date(baseDate);

    if (unit.startsWith("hour") || unit.startsWith("hr")) {
      exactTime.setHours(exactTime.getHours() + amount);
    } else {
      exactTime.setMinutes(exactTime.getMinutes() + amount);
    }

    return {
      type: "exact",
      exactTime,
    };
  }

  // Pattern for "X hours/minutes from now"
  const fromNowPattern =
    /^(\d+)\s*(hours?|minutes?|mins?|hrs?)\s*(?:from\s*now)?$/i;
  const fromNowMatch = input.match(fromNowPattern);

  if (fromNowMatch) {
    const amount = parseInt(fromNowMatch[1], 10);
    const unit = fromNowMatch[2].toLowerCase();

    const exactTime = new Date(baseDate);

    if (unit.startsWith("hour") || unit.startsWith("hr")) {
      exactTime.setHours(exactTime.getHours() + amount);
    } else {
      exactTime.setMinutes(exactTime.getMinutes() + amount);
    }

    return {
      type: "exact",
      exactTime,
    };
  }

  // Handle "in the next X hours" as a vague window
  const nextHoursPattern = /^in\s+the\s+next\s+(\d+)\s*hours?$/i;
  const nextHoursMatch = input.match(nextHoursPattern);

  if (nextHoursMatch) {
    const hours = parseInt(nextHoursMatch[1], 10);
    const startTime = new Date(baseDate);
    const endTime = new Date(baseDate);
    endTime.setHours(endTime.getHours() + hours);

    return {
      type: "vague",
      startTime,
      endTime,
    };
  }

  return null;
};

/**
 * Parses vague time expressions using the vague time mapper
 */
const parseVagueTime = (input: string, baseDate: Date): ParsedTime | null => {
  // Check if the input matches a known vague phrase
  if (isValidVaguePhrase(input)) {
    const times = getVagueTimeDates(input, baseDate);
    if (times) {
      return {
        type: "vague",
        startTime: times.startTime,
        endTime: times.endTime,
      };
    }
  }

  // Handle "today" keyword combinations
  const todayPattern = /^(?:sometime\s+)?today$/i;
  if (todayPattern.test(input)) {
    const startTime = new Date(baseDate);
    startTime.setHours(8, 0, 0, 0);
    const endTime = new Date(baseDate);
    endTime.setHours(22, 0, 0, 0);

    return {
      type: "vague",
      startTime,
      endTime,
    };
  }

  // Handle "tomorrow" keyword
  if (/^tomorrow$/i.test(input)) {
    const startTime = new Date(baseDate);
    startTime.setDate(startTime.getDate() + 1);
    startTime.setHours(8, 0, 0, 0);
    const endTime = new Date(startTime);
    endTime.setHours(22, 0, 0, 0);

    return {
      type: "vague",
      startTime,
      endTime,
    };
  }

  // Handle "tomorrow morning/afternoon/evening"
  const tomorrowPattern = /^tomorrow\s+(morning|afternoon|evening|night)$/i;
  const tomorrowMatch = input.match(tomorrowPattern);

  if (tomorrowMatch) {
    const period = tomorrowMatch[1].toLowerCase();
    const tomorrow = new Date(baseDate);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const times = getVagueTimeDates(period, tomorrow);
    if (times) {
      return {
        type: "vague",
        startTime: times.startTime,
        endTime: times.endTime,
      };
    }
  }

  return null;
};

/**
 * Formats a Date object to a user-friendly time string
 */
export const formatTimeForDisplay = (date: Date): string => {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

/**
 * Formats a vague time window for display
 */
export const formatVagueTimeForDisplay = (
  startTime: Date,
  endTime: Date
): string => {
  const startStr = formatTimeForDisplay(startTime);
  const endStr = formatTimeForDisplay(endTime);
  return `Between ${startStr} and ${endStr}`;
};

/**
 * Checks if the parsed time is in the future
 */
export const isTimeInFuture = (parsedTime: ParsedTime): boolean => {
  const now = new Date();

  if (parsedTime.type === "exact" && parsedTime.exactTime) {
    return parsedTime.exactTime > now;
  }

  if (parsedTime.type === "vague" && parsedTime.endTime) {
    return parsedTime.endTime > now;
  }

  return false;
};

/**
 * Suggests corrections for common misspellings
 */
export const suggestTimeCorrections = (input: string): string[] => {
  const suggestions: string[] = [];
  const normalizedInput = input.toLowerCase().trim();

  const commonPhrases = [
    "this morning",
    "this afternoon",
    "this evening",
    "tonight",
    "later today",
    "before lunch",
    "after lunch",
    "before dinner",
    "after dinner",
    "before bed",
  ];

  for (const phrase of commonPhrases) {
    if (
      phrase.includes(normalizedInput) ||
      normalizedInput.includes(phrase.split(" ")[0])
    ) {
      suggestions.push(phrase);
    }
  }

  return suggestions;
};
