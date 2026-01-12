import * as Crypto from "expo-crypto";
import { getDatabase } from "./db";
import {
  Task,
  TaskInput,
  Reminder,
  ReminderInput,
  DiaryEntry,
  DiaryEntryInput,
  Category,
  AppSettings,
} from "../types";

// Generate UUID using expo-crypto
const generateUUID = (): string => {
  return Crypto.randomUUID();
};

// ==================== TASKS ====================

export const createTask = async (input: TaskInput): Promise<Task> => {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const task: Task = {
    id: generateUUID(),
    title: input.title,
    description: input.description,
    date: input.date,
    isCompleted: false,
    category: input.category,
    createdAt: now,
    updatedAt: now,
  };

  await db.runAsync(
    `INSERT INTO tasks (id, title, description, date, is_completed, category, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      task.id,
      task.title,
      task.description || null,
      task.date,
      0,
      task.category || null,
      task.createdAt,
      task.updatedAt,
    ]
  );

  return task;
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(
    "SELECT * FROM tasks WHERE id = ?",
    [id]
  );

  if (!result) return null;

  return {
    id: result.id,
    title: result.title,
    description: result.description,
    date: result.date,
    isCompleted: result.is_completed === 1,
    category: result.category,
    createdAt: result.created_at,
    updatedAt: result.updated_at,
  };
};

export const getTasksByDate = async (date: string): Promise<Task[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT * FROM tasks WHERE date = ? ORDER BY created_at DESC",
    [date]
  );

  return results.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date,
    isCompleted: row.is_completed === 1,
    category: row.category,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
};

export const getAllTasks = async (): Promise<Task[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT * FROM tasks ORDER BY date DESC, created_at DESC"
  );

  return results.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date,
    isCompleted: row.is_completed === 1,
    category: row.category,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
};

export const updateTask = async (
  id: string,
  updates: Partial<TaskInput> & { isCompleted?: boolean }
): Promise<Task | null> => {
  const db = await getDatabase();
  const existingTask = await getTaskById(id);
  if (!existingTask) return null;

  const updatedTask = {
    ...existingTask,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await db.runAsync(
    `UPDATE tasks SET title = ?, description = ?, date = ?, is_completed = ?, category = ?, updated_at = ?
     WHERE id = ?`,
    [
      updatedTask.title,
      updatedTask.description || null,
      updatedTask.date,
      updatedTask.isCompleted ? 1 : 0,
      updatedTask.category || null,
      updatedTask.updatedAt,
      id,
    ]
  );

  return updatedTask;
};

export const toggleTaskCompletion = async (
  id: string
): Promise<Task | null> => {
  const task = await getTaskById(id);
  if (!task) return null;
  return updateTask(id, { isCompleted: !task.isCompleted });
};

export const deleteTask = async (id: string): Promise<boolean> => {
  const db = await getDatabase();
  const result = await db.runAsync("DELETE FROM tasks WHERE id = ?", [id]);
  return result.changes > 0;
};

// ==================== REMINDERS ====================

export const createReminder = async (
  input: ReminderInput
): Promise<Reminder> => {
  const db = await getDatabase();
  const reminder: Reminder = {
    id: generateUUID(),
    taskId: input.taskId,
    type: input.type,
    exactTime: input.exactTime,
    startTime: input.startTime,
    endTime: input.endTime,
    isTriggered: false,
  };

  await db.runAsync(
    `INSERT INTO reminders (id, task_id, type, exact_time, start_time, end_time, is_triggered, notification_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      reminder.id,
      reminder.taskId,
      reminder.type,
      reminder.exactTime || null,
      reminder.startTime || null,
      reminder.endTime || null,
      0,
      null,
    ]
  );

  return reminder;
};

export const getReminderById = async (id: string): Promise<Reminder | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(
    "SELECT * FROM reminders WHERE id = ?",
    [id]
  );

  if (!result) return null;

  return {
    id: result.id,
    taskId: result.task_id,
    type: result.type,
    exactTime: result.exact_time,
    startTime: result.start_time,
    endTime: result.end_time,
    isTriggered: result.is_triggered === 1,
    notificationId: result.notification_id,
  };
};

export const getRemindersByTaskId = async (
  taskId: string
): Promise<Reminder[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT * FROM reminders WHERE task_id = ?",
    [taskId]
  );

  return results.map((row) => ({
    id: row.id,
    taskId: row.task_id,
    type: row.type,
    exactTime: row.exact_time,
    startTime: row.start_time,
    endTime: row.end_time,
    isTriggered: row.is_triggered === 1,
    notificationId: row.notification_id,
  }));
};

export const getAllReminders = async (): Promise<Reminder[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT * FROM reminders ORDER BY COALESCE(exact_time, start_time) ASC"
  );

  return results.map((row) => ({
    id: row.id,
    taskId: row.task_id,
    type: row.type,
    exactTime: row.exact_time,
    startTime: row.start_time,
    endTime: row.end_time,
    isTriggered: row.is_triggered === 1,
    notificationId: row.notification_id,
  }));
};

export const updateReminderNotificationId = async (
  id: string,
  notificationId: string
): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync("UPDATE reminders SET notification_id = ? WHERE id = ?", [
    notificationId,
    id,
  ]);
};

export const markReminderTriggered = async (id: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync("UPDATE reminders SET is_triggered = 1 WHERE id = ?", [id]);
};

export const deleteReminder = async (id: string): Promise<boolean> => {
  const db = await getDatabase();
  const result = await db.runAsync("DELETE FROM reminders WHERE id = ?", [id]);
  return result.changes > 0;
};

// ==================== DIARY ENTRIES ====================

export const createDiaryEntry = async (
  input: DiaryEntryInput
): Promise<DiaryEntry> => {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const entry: DiaryEntry = {
    id: generateUUID(),
    date: input.date,
    content: input.content,
    mood: input.mood,
    tags: input.tags,
    images: input.images,
    createdAt: now,
    updatedAt: now,
  };

  await db.runAsync(
    `INSERT INTO diary_entries (id, date, content, mood, tags, images, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.id,
      entry.date,
      entry.content,
      entry.mood || null,
      entry.tags ? JSON.stringify(entry.tags) : null,
      entry.images ? JSON.stringify(entry.images) : null,
      entry.createdAt,
      entry.updatedAt,
    ]
  );

  return entry;
};

export const getDiaryEntryById = async (
  id: string
): Promise<DiaryEntry | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(
    "SELECT * FROM diary_entries WHERE id = ?",
    [id]
  );

  if (!result) return null;

  return {
    id: result.id,
    date: result.date,
    content: result.content,
    mood: result.mood,
    tags: result.tags ? JSON.parse(result.tags) : undefined,
    images: result.images ? JSON.parse(result.images) : undefined,
    createdAt: result.created_at,
    updatedAt: result.updated_at,
  };
};

export const getDiaryEntryByDate = async (
  date: string
): Promise<DiaryEntry | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(
    "SELECT * FROM diary_entries WHERE date = ?",
    [date]
  );

  if (!result) return null;

  return {
    id: result.id,
    date: result.date,
    content: result.content,
    mood: result.mood,
    tags: result.tags ? JSON.parse(result.tags) : undefined,
    images: result.images ? JSON.parse(result.images) : undefined,
    createdAt: result.created_at,
    updatedAt: result.updated_at,
  };
};

export const getAllDiaryEntries = async (): Promise<DiaryEntry[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT * FROM diary_entries ORDER BY date DESC"
  );

  return results.map((row) => ({
    id: row.id,
    date: row.date,
    content: row.content,
    mood: row.mood,
    tags: row.tags ? JSON.parse(row.tags) : undefined,
    images: row.images ? JSON.parse(row.images) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
};

export const searchDiaryEntries = async (
  query: string
): Promise<DiaryEntry[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    `SELECT * FROM diary_entries WHERE content LIKE ? OR tags LIKE ? ORDER BY date DESC`,
    [`%${query}%`, `%${query}%`]
  );

  return results.map((row) => ({
    id: row.id,
    date: row.date,
    content: row.content,
    mood: row.mood,
    tags: row.tags ? JSON.parse(row.tags) : undefined,
    images: row.images ? JSON.parse(row.images) : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
};

export const updateDiaryEntry = async (
  id: string,
  updates: Partial<DiaryEntryInput>
): Promise<DiaryEntry | null> => {
  const db = await getDatabase();
  const existingEntry = await getDiaryEntryById(id);
  if (!existingEntry) return null;

  const updatedEntry = {
    ...existingEntry,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await db.runAsync(
    `UPDATE diary_entries SET date = ?, content = ?, mood = ?, tags = ?, images = ?, updated_at = ?
     WHERE id = ?`,
    [
      updatedEntry.date,
      updatedEntry.content,
      updatedEntry.mood || null,
      updatedEntry.tags ? JSON.stringify(updatedEntry.tags) : null,
      updatedEntry.images ? JSON.stringify(updatedEntry.images) : null,
      updatedEntry.updatedAt,
      id,
    ]
  );

  return updatedEntry;
};

export const deleteDiaryEntry = async (id: string): Promise<boolean> => {
  const db = await getDatabase();
  const result = await db.runAsync("DELETE FROM diary_entries WHERE id = ?", [
    id,
  ]);
  return result.changes > 0;
};

// ==================== CATEGORIES ====================

export const createCategory = async (
  name: string,
  color: string,
  icon?: string
): Promise<Category> => {
  const db = await getDatabase();
  const category: Category = {
    id: generateUUID(),
    name,
    color,
    icon,
  };

  await db.runAsync(
    "INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)",
    [category.id, category.name, category.color, category.icon || null]
  );

  return category;
};

export const getAllCategories = async (): Promise<Category[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT * FROM categories ORDER BY name"
  );

  return results.map((row) => ({
    id: row.id,
    name: row.name,
    color: row.color,
    icon: row.icon,
  }));
};

export const deleteCategory = async (id: string): Promise<boolean> => {
  const db = await getDatabase();
  const result = await db.runAsync("DELETE FROM categories WHERE id = ?", [id]);
  return result.changes > 0;
};

// ==================== SETTINGS ====================

export const getSetting = async (key: string): Promise<string | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(
    "SELECT value FROM settings WHERE key = ?",
    [key]
  );
  return result?.value || null;
};

export const setSetting = async (key: string, value: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
    [key, value]
  );
};

export const getAppSettings = async (): Promise<AppSettings> => {
  const theme = (await getSetting("theme")) || "system";
  const language = (await getSetting("language")) || "en";
  const biometricLock = (await getSetting("biometricLock")) || "false";
  const notifications = (await getSetting("notifications")) || "true";
  const defaultReminderTime =
    (await getSetting("defaultReminderTime")) || "09:00";

  return {
    theme: theme as "light" | "dark" | "system",
    language,
    biometricLockEnabled: biometricLock === "true",
    notificationsEnabled: notifications === "true",
    defaultReminderTime,
  };
};

export const saveAppSettings = async (
  settings: Partial<AppSettings>
): Promise<void> => {
  if (settings.theme !== undefined) {
    await setSetting("theme", settings.theme);
  }
  if (settings.language !== undefined) {
    await setSetting("language", settings.language);
  }
  if (settings.biometricLockEnabled !== undefined) {
    await setSetting("biometricLock", settings.biometricLockEnabled.toString());
  }
  if (settings.notificationsEnabled !== undefined) {
    await setSetting("notifications", settings.notificationsEnabled.toString());
  }
  if (settings.defaultReminderTime !== undefined) {
    await setSetting("defaultReminderTime", settings.defaultReminderTime);
  }
};

// ==================== UTILITY ====================

export const getDatesWithTasks = async (): Promise<string[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT DISTINCT date FROM tasks ORDER BY date DESC"
  );
  return results.map((row) => row.date);
};

export const getDatesWithDiaryEntries = async (): Promise<string[]> => {
  const db = await getDatabase();
  const results = await db.getAllAsync<any>(
    "SELECT DISTINCT date FROM diary_entries ORDER BY date DESC"
  );
  return results.map((row) => row.date);
};
