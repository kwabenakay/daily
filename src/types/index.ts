// Task Types
export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  isCompleted: boolean;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  date: string;
  category?: string;
}

// Reminder Types
export type ReminderType = "exact" | "vague";

export interface Reminder {
  id: string;
  taskId: string;
  type: ReminderType;
  exactTime?: string; // ISO datetime string
  startTime?: string; // ISO datetime string for vague
  endTime?: string; // ISO datetime string for vague
  isTriggered: boolean;
  notificationId?: string;
}

export interface ReminderInput {
  taskId: string;
  type: ReminderType;
  exactTime?: string;
  startTime?: string;
  endTime?: string;
}

// Diary Types
export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  content: string;
  mood?: Mood;
  tags?: string[];
  images?: string[]; // Array of local file paths
  createdAt: string;
  updatedAt: string;
}

export interface DiaryEntryInput {
  date: string;
  content: string;
  mood?: Mood;
  tags?: string[];
  images?: string[];
}

export type Mood =
  | "happy"
  | "sad"
  | "neutral"
  | "excited"
  | "anxious"
  | "calm"
  | "angry"
  | "tired";

// Time Parsing Types
export interface VagueTimeWindow {
  start: string; // "HH:MM" format
  end: string; // "HH:MM" format
}

export interface ParsedTime {
  type: "exact" | "vague";
  exactTime?: Date;
  startTime?: Date;
  endTime?: Date;
}

// Settings Types
export interface AppSettings {
  theme: "light" | "dark" | "system";
  language: string;
  biometricLockEnabled: boolean;
  notificationsEnabled: boolean;
  defaultReminderTime: string; // "HH:MM" format
}

// Navigation Types
export type RootStackParamList = {
  Main: undefined;
  AddTask: { date?: string } | undefined;
  EditTask: { taskId: string };
  TaskDetails: { taskId: string };
  AddDiary: { date?: string } | undefined;
  EditDiary: { entryId: string };
  DiaryDetails: { entryId: string };
  AddReminder: { taskId: string };
  Settings: undefined;
};

export type MainTabParamList = {
  Tasks: undefined;
  Diary: undefined;
  Reminders: undefined;
  SettingsTab: undefined;
};

// Category type
export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
}

// Calendar marking types
export interface CalendarMarking {
  marked?: boolean;
  dotColor?: string;
  selected?: boolean;
  selectedColor?: string;
}
