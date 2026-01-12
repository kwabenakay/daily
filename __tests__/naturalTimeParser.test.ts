import {
  parseNaturalTime,
  formatTimeForDisplay,
  formatVagueTimeForDisplay,
  isTimeInFuture,
  suggestTimeCorrections,
} from "../src/utils/time/naturalTimeParser";

describe("naturalTimeParser", () => {
  describe("parseNaturalTime - exact times", () => {
    it('should parse "3:00 PM"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("3:00 PM", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getHours()).toBe(15);
      expect(result?.exactTime?.getMinutes()).toBe(0);
    });

    it('should parse "3pm"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("3pm", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getHours()).toBe(15);
    });

    it('should parse "9:30am"', () => {
      const baseDate = new Date(2025, 11, 1, 8, 0, 0);
      const result = parseNaturalTime("9:30am", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getHours()).toBe(9);
      expect(result?.exactTime?.getMinutes()).toBe(30);
    });

    it('should parse "12pm" as noon', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("12pm", baseDate);

      expect(result).not.toBeNull();
      expect(result?.exactTime?.getHours()).toBe(12);
    });

    it('should parse "12am" as midnight', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("12am", baseDate);

      expect(result).not.toBeNull();
      expect(result?.exactTime?.getHours()).toBe(0);
    });

    it('should parse 24-hour format "15:00"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("15:00", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getHours()).toBe(15);
    });

    it('should parse "at 3pm"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("at 3pm", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getHours()).toBe(15);
    });
  });

  describe("parseNaturalTime - relative times", () => {
    it('should parse "in 2 hours"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("in 2 hours", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getHours()).toBe(12);
    });

    it('should parse "in 30 minutes"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("in 30 minutes", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("exact");
      expect(result?.exactTime?.getMinutes()).toBe(30);
    });

    it('should parse "in 1 hour"', () => {
      const baseDate = new Date(2025, 11, 1, 14, 0, 0);
      const result = parseNaturalTime("in 1 hour", baseDate);

      expect(result).not.toBeNull();
      expect(result?.exactTime?.getHours()).toBe(15);
    });

    it('should parse "2 hours from now"', () => {
      const baseDate = new Date(2025, 11, 1, 10, 0, 0);
      const result = parseNaturalTime("2 hours from now", baseDate);

      expect(result).not.toBeNull();
      expect(result?.exactTime?.getHours()).toBe(12);
    });
  });

  describe("parseNaturalTime - vague times", () => {
    it('should parse "this morning"', () => {
      const baseDate = new Date(2025, 11, 1, 8, 0, 0);
      const result = parseNaturalTime("this morning", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("vague");
      expect(result?.startTime?.getHours()).toBe(6);
      expect(result?.endTime?.getHours()).toBe(12);
    });

    it('should parse "this evening"', () => {
      const baseDate = new Date(2025, 11, 1, 12, 0, 0);
      const result = parseNaturalTime("this evening", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("vague");
      expect(result?.startTime?.getHours()).toBe(17);
      expect(result?.endTime?.getHours()).toBe(21);
    });

    it('should parse "tonight"', () => {
      const baseDate = new Date(2025, 11, 1, 12, 0, 0);
      const result = parseNaturalTime("tonight", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("vague");
      expect(result?.startTime?.getHours()).toBe(19);
    });

    it('should parse "tomorrow"', () => {
      const baseDate = new Date(2025, 11, 1, 12, 0, 0);
      const result = parseNaturalTime("tomorrow", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("vague");
      expect(result?.startTime?.getDate()).toBe(2);
    });

    it('should parse "tomorrow morning"', () => {
      const baseDate = new Date(2025, 11, 1, 12, 0, 0);
      const result = parseNaturalTime("tomorrow morning", baseDate);

      expect(result).not.toBeNull();
      expect(result?.type).toBe("vague");
      expect(result?.startTime?.getDate()).toBe(2);
      expect(result?.startTime?.getHours()).toBe(6);
    });
  });

  describe("parseNaturalTime - invalid inputs", () => {
    it("should return null for invalid input", () => {
      expect(parseNaturalTime("random text")).toBeNull();
      expect(parseNaturalTime("hello world")).toBeNull();
      expect(parseNaturalTime("")).toBeNull();
    });
  });

  describe("isTimeInFuture", () => {
    it("should return true for future exact time", () => {
      const futureTime = new Date();
      futureTime.setHours(futureTime.getHours() + 1);

      const result = isTimeInFuture({
        type: "exact",
        exactTime: futureTime,
      });

      expect(result).toBe(true);
    });

    it("should return false for past exact time", () => {
      const pastTime = new Date();
      pastTime.setHours(pastTime.getHours() - 1);

      const result = isTimeInFuture({
        type: "exact",
        exactTime: pastTime,
      });

      expect(result).toBe(false);
    });

    it("should return true for future vague time window", () => {
      const futureStart = new Date();
      futureStart.setHours(futureStart.getHours() + 1);
      const futureEnd = new Date();
      futureEnd.setHours(futureEnd.getHours() + 3);

      const result = isTimeInFuture({
        type: "vague",
        startTime: futureStart,
        endTime: futureEnd,
      });

      expect(result).toBe(true);
    });
  });

  describe("suggestTimeCorrections", () => {
    it("should suggest corrections for partial input", () => {
      const suggestions = suggestTimeCorrections("morning");
      expect(suggestions).toContain("this morning");
    });

    it("should return empty array for unrelated input", () => {
      const suggestions = suggestTimeCorrections("xyz");
      expect(suggestions.length).toBe(0);
    });
  });
});
