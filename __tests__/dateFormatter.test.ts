import {
  formatDate,
  parseDate,
  formatDateForDisplay,
  formatDateShort,
  getRelativeDateString,
  formatDateTime,
  formatTime,
  isSameDay,
  startOfDay,
  endOfDay,
  addDays,
  getDatesBetween,
  getTodayString,
} from "../src/utils/formatting/dateFormatter";

describe("dateFormatter", () => {
  describe("formatDate", () => {
    it("should format date to YYYY-MM-DD", () => {
      const date = new Date(2025, 11, 1); // December 1, 2025
      expect(formatDate(date)).toBe("2025-12-01");
    });

    it("should pad single digit month and day", () => {
      const date = new Date(2025, 0, 5); // January 5, 2025
      expect(formatDate(date)).toBe("2025-01-05");
    });
  });

  describe("parseDate", () => {
    it("should parse YYYY-MM-DD to Date", () => {
      const result = parseDate("2025-12-01");
      expect(result.getFullYear()).toBe(2025);
      expect(result.getMonth()).toBe(11); // 0-indexed
      expect(result.getDate()).toBe(1);
    });
  });

  describe("formatDateForDisplay", () => {
    it("should format Date object", () => {
      const date = new Date(2025, 11, 1);
      const result = formatDateForDisplay(date);
      expect(result).toContain("2025");
      expect(result).toContain("December") || expect(result).toContain("Dec");
    });

    it("should format date string", () => {
      const result = formatDateForDisplay("2025-12-01");
      expect(result).toContain("2025");
    });
  });

  describe("getRelativeDateString", () => {
    it('should return "Today" for today', () => {
      const today = new Date();
      const result = getRelativeDateString(today);
      expect(result).toBe("Today");
    });

    it('should return "Tomorrow" for tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const result = getRelativeDateString(tomorrow);
      expect(result).toBe("Tomorrow");
    });

    it('should return "Yesterday" for yesterday', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = getRelativeDateString(yesterday);
      expect(result).toBe("Yesterday");
    });
  });

  describe("isSameDay", () => {
    it("should return true for same day", () => {
      const date1 = new Date(2025, 11, 1, 10, 0);
      const date2 = new Date(2025, 11, 1, 15, 30);
      expect(isSameDay(date1, date2)).toBe(true);
    });

    it("should return false for different days", () => {
      const date1 = new Date(2025, 11, 1);
      const date2 = new Date(2025, 11, 2);
      expect(isSameDay(date1, date2)).toBe(false);
    });

    it("should work with date strings", () => {
      expect(isSameDay("2025-12-01", "2025-12-01")).toBe(true);
      expect(isSameDay("2025-12-01", "2025-12-02")).toBe(false);
    });
  });

  describe("startOfDay", () => {
    it("should return midnight of the same day", () => {
      const date = new Date(2025, 11, 1, 15, 30, 45);
      const result = startOfDay(date);

      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getDate()).toBe(1);
    });
  });

  describe("endOfDay", () => {
    it("should return end of the same day", () => {
      const date = new Date(2025, 11, 1, 10, 0, 0);
      const result = endOfDay(date);

      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
      expect(result.getDate()).toBe(1);
    });
  });

  describe("addDays", () => {
    it("should add positive days", () => {
      const date = new Date(2025, 11, 1);
      const result = addDays(date, 5);
      expect(result.getDate()).toBe(6);
    });

    it("should subtract days with negative number", () => {
      const date = new Date(2025, 11, 10);
      const result = addDays(date, -5);
      expect(result.getDate()).toBe(5);
    });

    it("should handle month transitions", () => {
      const date = new Date(2025, 10, 30); // November 30
      const result = addDays(date, 2);
      expect(result.getMonth()).toBe(11); // December
      expect(result.getDate()).toBe(2);
    });
  });

  describe("getDatesBetween", () => {
    it("should return array of dates between two dates", () => {
      const start = new Date(2025, 11, 1);
      const end = new Date(2025, 11, 5);
      const result = getDatesBetween(start, end);

      expect(result.length).toBe(5);
      expect(result[0].getDate()).toBe(1);
      expect(result[4].getDate()).toBe(5);
    });

    it("should return single date if start equals end", () => {
      const date = new Date(2025, 11, 1);
      const result = getDatesBetween(date, date);
      expect(result.length).toBe(1);
    });
  });

  describe("getTodayString", () => {
    it("should return today in YYYY-MM-DD format", () => {
      const result = getTodayString();
      const today = new Date();
      const expected = formatDate(today);
      expect(result).toBe(expected);
    });
  });
});
