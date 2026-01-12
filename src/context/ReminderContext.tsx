import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import { Reminder, ReminderInput, Task } from "../types";
import {
  createReminder,
  getReminderById,
  getRemindersByTaskId,
  getAllReminders,
  deleteReminder,
  getTaskById,
} from "../database";
import {
  scheduleReminder,
  cancelReminder,
  setupNotificationListeners,
  requestNotificationPermissions,
} from "../notifications";

interface ReminderWithTask extends Reminder {
  task?: Task;
}

interface ReminderContextType {
  reminders: ReminderWithTask[];
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
  loadReminders: () => Promise<void>;
  loadRemindersForTask: (taskId: string) => Promise<Reminder[]>;
  addReminder: (input: ReminderInput) => Promise<Reminder>;
  removeReminder: (id: string) => Promise<boolean>;
  requestPermissions: () => Promise<boolean>;
  clearError: () => void;
}

const ReminderContext = createContext<ReminderContextType | undefined>(
  undefined
);

export const ReminderProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [reminders, setReminders] = useState<ReminderWithTask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    // Setup notification listeners
    const unsubscribe = setupNotificationListeners(
      (notification) => {
        console.log("Notification received:", notification);
      },
      (response) => {
        console.log("Notification response:", response);
      }
    );

    // Check permissions
    requestNotificationPermissions().then(setHasPermission);

    return unsubscribe;
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadReminders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const allReminders = await getAllReminders();

      // Load associated tasks
      const remindersWithTasks = await Promise.all(
        allReminders.map(async (reminder) => {
          const task = await getTaskById(reminder.taskId);
          return { ...reminder, task: task || undefined };
        })
      );

      setReminders(remindersWithTasks);
    } catch (err) {
      setError("Failed to load reminders");
      console.error("Error loading reminders:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadRemindersForTask = useCallback(
    async (taskId: string): Promise<Reminder[]> => {
      try {
        return await getRemindersByTaskId(taskId);
      } catch (err) {
        console.error("Error loading reminders for task:", err);
        return [];
      }
    },
    []
  );

  const addReminder = useCallback(
    async (input: ReminderInput): Promise<Reminder> => {
      setError(null);
      try {
        const newReminder = await createReminder(input);

        // Get the associated task
        const task = await getTaskById(input.taskId);

        if (task && hasPermission) {
          // Schedule the notification
          await scheduleReminder(newReminder, task);
        }

        const reminderWithTask: ReminderWithTask = {
          ...newReminder,
          task: task || undefined,
        };

        setReminders((prev) => [...prev, reminderWithTask]);
        return newReminder;
      } catch (err) {
        setError("Failed to add reminder");
        console.error("Error adding reminder:", err);
        throw err;
      }
    },
    [hasPermission]
  );

  const removeReminder = useCallback(async (id: string): Promise<boolean> => {
    setError(null);
    try {
      const reminder = await getReminderById(id);

      // Cancel the notification if it exists
      if (reminder?.notificationId) {
        await cancelReminder(reminder.notificationId);
      }

      const success = await deleteReminder(id);
      if (success) {
        setReminders((prev) => prev.filter((r) => r.id !== id));
      }
      return success;
    } catch (err) {
      setError("Failed to delete reminder");
      console.error("Error deleting reminder:", err);
      throw err;
    }
  }, []);

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    const granted = await requestNotificationPermissions();
    setHasPermission(granted);
    return granted;
  }, []);

  return (
    <ReminderContext.Provider
      value={{
        reminders,
        isLoading,
        error,
        hasPermission,
        loadReminders,
        loadRemindersForTask,
        addReminder,
        removeReminder,
        requestPermissions,
        clearError,
      }}
    >
      {children}
    </ReminderContext.Provider>
  );
};

export const useReminder = (): ReminderContextType => {
  const context = useContext(ReminderContext);
  if (!context) {
    throw new Error("useReminder must be used within a ReminderProvider");
  }
  return context;
};
