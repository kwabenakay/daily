import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import * as LocalAuthentication from "expo-local-authentication";
import { DiaryEntry, DiaryEntryInput, Mood } from "../types";
import {
  createDiaryEntry,
  getDiaryEntryById,
  getDiaryEntryByDate,
  getAllDiaryEntries,
  updateDiaryEntry,
  deleteDiaryEntry,
  searchDiaryEntries,
  getDatesWithDiaryEntries,
} from "../database";
import { useTheme } from "./ThemeContext";

interface DiaryContextType {
  entries: DiaryEntry[];
  isLoading: boolean;
  error: string | null;
  isLocked: boolean;
  loadEntries: () => Promise<void>;
  loadEntryForDate: (date: string) => Promise<DiaryEntry | null>;
  addEntry: (input: DiaryEntryInput) => Promise<DiaryEntry>;
  editEntry: (
    id: string,
    updates: Partial<DiaryEntryInput>
  ) => Promise<DiaryEntry | null>;
  removeEntry: (id: string) => Promise<boolean>;
  getEntry: (id: string) => Promise<DiaryEntry | null>;
  search: (query: string) => Promise<DiaryEntry[]>;
  getEntryDates: () => Promise<string[]>;
  unlock: () => Promise<boolean>;
  lock: () => void;
  clearError: () => void;
}

const DiaryContext = createContext<DiaryContextType | undefined>(undefined);

export const DiaryProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { settings } = useTheme();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(true);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const unlock = useCallback(async (): Promise<boolean> => {
    if (!settings.biometricLockEnabled) {
      setIsLocked(false);
      return true;
    }

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        setIsLocked(false);
        return true;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        setIsLocked(false);
        return true;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to access your diary",
        fallbackLabel: "Use passcode",
      });

      if (result.success) {
        setIsLocked(false);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Biometric auth error:", err);
      return false;
    }
  }, [settings.biometricLockEnabled]);

  const lock = useCallback(() => {
    if (settings.biometricLockEnabled) {
      setIsLocked(true);
    }
  }, [settings.biometricLockEnabled]);

  const loadEntries = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const allEntries = await getAllDiaryEntries();
      setEntries(allEntries);
    } catch (err) {
      setError("Failed to load diary entries");
      console.error("Error loading diary entries:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadEntryForDate = useCallback(
    async (date: string): Promise<DiaryEntry | null> => {
      try {
        return await getDiaryEntryByDate(date);
      } catch (err) {
        console.error("Error loading entry for date:", err);
        return null;
      }
    },
    []
  );

  const addEntry = useCallback(
    async (input: DiaryEntryInput): Promise<DiaryEntry> => {
      setError(null);
      try {
        const newEntry = await createDiaryEntry(input);
        setEntries((prev) =>
          [newEntry, ...prev].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          )
        );
        return newEntry;
      } catch (err) {
        setError("Failed to add entry");
        console.error("Error adding entry:", err);
        throw err;
      }
    },
    []
  );

  const editEntry = useCallback(
    async (
      id: string,
      updates: Partial<DiaryEntryInput>
    ): Promise<DiaryEntry | null> => {
      setError(null);
      try {
        const updatedEntry = await updateDiaryEntry(id, updates);
        if (updatedEntry) {
          setEntries((prev) =>
            prev.map((entry) => (entry.id === id ? updatedEntry : entry))
          );
        }
        return updatedEntry;
      } catch (err) {
        setError("Failed to update entry");
        console.error("Error updating entry:", err);
        throw err;
      }
    },
    []
  );

  const removeEntry = useCallback(async (id: string): Promise<boolean> => {
    setError(null);
    try {
      const success = await deleteDiaryEntry(id);
      if (success) {
        setEntries((prev) => prev.filter((entry) => entry.id !== id));
      }
      return success;
    } catch (err) {
      setError("Failed to delete entry");
      console.error("Error deleting entry:", err);
      throw err;
    }
  }, []);

  const getEntry = useCallback(
    async (id: string): Promise<DiaryEntry | null> => {
      try {
        return await getDiaryEntryById(id);
      } catch (err) {
        console.error("Error getting entry:", err);
        return null;
      }
    },
    []
  );

  const search = useCallback(async (query: string): Promise<DiaryEntry[]> => {
    try {
      return await searchDiaryEntries(query);
    } catch (err) {
      console.error("Error searching entries:", err);
      return [];
    }
  }, []);

  const getEntryDates = useCallback(async (): Promise<string[]> => {
    return getDatesWithDiaryEntries();
  }, []);

  return (
    <DiaryContext.Provider
      value={{
        entries,
        isLoading,
        error,
        isLocked,
        loadEntries,
        loadEntryForDate,
        addEntry,
        editEntry,
        removeEntry,
        getEntry,
        search,
        getEntryDates,
        unlock,
        lock,
        clearError,
      }}
    >
      {children}
    </DiaryContext.Provider>
  );
};

export const useDiary = (): DiaryContextType => {
  const context = useContext(DiaryContext);
  if (!context) {
    throw new Error("useDiary must be used within a DiaryProvider");
  }
  return context;
};
