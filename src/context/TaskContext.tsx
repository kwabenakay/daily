import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { Task, TaskInput, Category } from "../types";
import {
  createTask,
  getTaskById,
  getTasksByDate,
  getAllTasks,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
  getAllCategories,
  createCategory,
  deleteCategory,
  getDatesWithTasks,
} from "../database";

interface TaskContextType {
  tasks: Task[];
  categories: Category[];
  selectedDate: string;
  isLoading: boolean;
  error: string | null;
  setSelectedDate: (date: string) => void;
  loadTasksForDate: (date: string) => Promise<void>;
  loadAllTasks: () => Promise<void>;
  addTask: (input: TaskInput) => Promise<Task>;
  editTask: (id: string, updates: Partial<TaskInput>) => Promise<Task | null>;
  removeTask: (id: string) => Promise<boolean>;
  toggleComplete: (id: string) => Promise<Task | null>;
  getTask: (id: string) => Promise<Task | null>;
  loadCategories: () => Promise<void>;
  addCategory: (
    name: string,
    color: string,
    icon?: string
  ) => Promise<Category>;
  removeCategory: (id: string) => Promise<boolean>;
  getTaskDates: () => Promise<string[]>;
  clearError: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const TaskProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    formatDate(new Date())
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadTasksForDate = useCallback(async (date: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const dateTasks = await getTasksByDate(date);
      setTasks(dateTasks);
    } catch (err) {
      setError("Failed to load tasks");
      console.error("Error loading tasks:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadAllTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const allTasks = await getAllTasks();
      setTasks(allTasks);
    } catch (err) {
      setError("Failed to load tasks");
      console.error("Error loading all tasks:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTask = useCallback(async (input: TaskInput): Promise<Task> => {
    setError(null);
    try {
      const newTask = await createTask(input);
      setTasks((prev) => [newTask, ...prev]);
      return newTask;
    } catch (err) {
      setError("Failed to add task");
      console.error("Error adding task:", err);
      throw err;
    }
  }, []);

  const editTask = useCallback(
    async (id: string, updates: Partial<TaskInput>): Promise<Task | null> => {
      setError(null);
      try {
        const updatedTask = await updateTask(id, updates);
        if (updatedTask) {
          setTasks((prev) =>
            prev.map((task) => (task.id === id ? updatedTask : task))
          );
        }
        return updatedTask;
      } catch (err) {
        setError("Failed to update task");
        console.error("Error updating task:", err);
        throw err;
      }
    },
    []
  );

  const removeTask = useCallback(async (id: string): Promise<boolean> => {
    setError(null);
    try {
      const success = await deleteTask(id);
      if (success) {
        setTasks((prev) => prev.filter((task) => task.id !== id));
      }
      return success;
    } catch (err) {
      setError("Failed to delete task");
      console.error("Error deleting task:", err);
      throw err;
    }
  }, []);

  const toggleComplete = useCallback(
    async (id: string): Promise<Task | null> => {
      setError(null);
      try {
        const updatedTask = await toggleTaskCompletion(id);
        if (updatedTask) {
          setTasks((prev) =>
            prev.map((task) => (task.id === id ? updatedTask : task))
          );
        }
        return updatedTask;
      } catch (err) {
        setError("Failed to update task");
        console.error("Error toggling task:", err);
        throw err;
      }
    },
    []
  );

  const getTask = useCallback(async (id: string): Promise<Task | null> => {
    try {
      return await getTaskById(id);
    } catch (err) {
      console.error("Error getting task:", err);
      return null;
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const cats = await getAllCategories();
      setCategories(cats);
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  }, []);

  const addCategory = useCallback(
    async (name: string, color: string, icon?: string): Promise<Category> => {
      const category = await createCategory(name, color, icon);
      setCategories((prev) => [...prev, category]);
      return category;
    },
    []
  );

  const removeCategory = useCallback(async (id: string): Promise<boolean> => {
    const success = await deleteCategory(id);
    if (success) {
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
    }
    return success;
  }, []);

  const getTaskDates = useCallback(async (): Promise<string[]> => {
    return getDatesWithTasks();
  }, []);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        categories,
        selectedDate,
        isLoading,
        error,
        setSelectedDate,
        loadTasksForDate,
        loadAllTasks,
        addTask,
        editTask,
        removeTask,
        toggleComplete,
        getTask,
        loadCategories,
        addCategory,
        removeCategory,
        getTaskDates,
        clearError,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTask must be used within a TaskProvider");
  }
  return context;
};
