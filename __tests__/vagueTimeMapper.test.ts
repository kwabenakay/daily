import {
  getVagueTimeWindow,
  getVagueTimeDates,
  timeStringToDate,
  isValidVaguePhrase,
  getAvailableVaguePhrases,
  getRandomTimeInWindow,
} from "../src/utils/time/vagueTimeMapper";

describe("vagueTimeMapper", () => {
  describe("getVagueTimeWindow", () => {
    it('should return correct window for "morning"', () => {
      const window = getVagueTimeWindow("morning");
      expect(window).toEqual({ start: "06:00", end: "12:00" });
    });

    it('should return correct window for "this evening"', () => {
      const window = getVagueTimeWindow("this evening");
      expect(window).toEqual({ start: "17:00", end: "21:00" });
    });

    it('should return correct window for "tonight"', () => {
      const window = getVagueTimeWindow("tonight");
      expect(window).toEqual({ start: "19:00", end: "23:59" });
    });

    it('should return correct window for "before bed"', () => {
      const window = getVagueTimeWindow("before bed");
      expect(window).toEqual({ start: "21:00", end: "23:30" });
    });

    it('should return correct window for "lunchtime"', () => {
      const window = getVagueTimeWindow("lunchtime");
      expect(window).toEqual({ start: "12:00", end: "13:00" });
    });

    it("should return null for unknown phrase", () => {
      const window = getVagueTimeWindow("random time");
      expect(window).toBeNull();
    });

    it("should be case insensitive", () => {
      const window = getVagueTimeWindow("MORNING");
      expect(window).toEqual({ start: "06:00", end: "12:00" });
    });

    it("should handle extra whitespace", () => {
      const window = getVagueTimeWindow("  morning  ");
      expect(window).toEqual({ start: "06:00", end: "12:00" });
    });
  });

  describe("timeStringToDate", () => {
    it('should convert "09:00" to correct Date', () => {
      const baseDate = new Date(2025, 11, 1); // December 1, 2025
      const result = timeStringToDate("09:00", baseDate);

      expect(result.getHours()).toBe(9);
      expect(result.getMinutes()).toBe(0);
      expect(result.getDate()).toBe(1);
      expect(result.getMonth()).toBe(11);
    });

    it('should convert "14:30" to correct Date', () => {
      const baseDate = new Date(2025, 11, 1);
      const result = timeStringToDate("14:30", baseDate);

      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });

    it('should convert "23:59" to correct Date', () => {
      const baseDate = new Date(2025, 11, 1);
      const result = timeStringToDate("23:59", baseDate);

      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
    });
  });

  describe("getVagueTimeDates", () => {
    it("should return Date objects for valid phrase", () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = getVagueTimeDates("evening", baseDate);

      expect(result).not.toBeNull();
      expect(result?.startTime.getHours()).toBe(17);
      expect(result?.endTime.getHours()).toBe(21);
    });

    it("should return null for invalid phrase", () => {
      const result = getVagueTimeDates("unknown phrase");
      expect(result).toBeNull();
    });
  });

  describe("isValidVaguePhrase", () => {
    it("should return true for valid phrases", () => {
      expect(isValidVaguePhrase("morning")).toBe(true);
      expect(isValidVaguePhrase("this afternoon")).toBe(true);
      expect(isValidVaguePhrase("tonight")).toBe(true);
      expect(isValidVaguePhrase("before dinner")).toBe(true);
    });

    it("should return false for invalid phrases", () => {
      expect(isValidVaguePhrase("random")).toBe(false);
      expect(isValidVaguePhrase("at 3pm")).toBe(false);
      expect(isValidVaguePhrase("")).toBe(false);
    });
  });

  describe("getAvailableVaguePhrases", () => {
    it("should return an array of strings", () => {
      const phrases = getAvailableVaguePhrases();
      expect(Array.isArray(phrases)).toBe(true);
      expect(phrases.length).toBeGreaterThan(0);
      expect(phrases).toContain("morning");
      expect(phrases).toContain("evening");
      expect(phrases).toContain("tonight");
    });
  });

  describe("getRandomTimeInWindow", () => {
    it("should return a time within the window", () => {
      const startTime = new Date(2025, 11, 1, 9, 0);
      const endTime = new Date(2025, 11, 1, 12, 0);

      for (let i = 0; i < 10; i++) {
        const randomTime = getRandomTimeInWindow(startTime, endTime);
        expect(randomTime.getTime()).toBeGreaterThanOrEqual(
          startTime.getTime()
        );
        expect(randomTime.getTime()).toBeLessThanOrEqual(endTime.getTime());
      }
    });
  });
});
