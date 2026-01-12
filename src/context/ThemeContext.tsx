import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { getAppSettings, saveAppSettings } from "../database";
import { AppSettings } from "../types";

type ThemeMode = "light" | "dark";

interface ThemeContextType {
  theme: ThemeMode;
  settings: AppSettings;
  setThemeMode: (mode: "light" | "dark" | "system") => void;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  colors: ThemeColors;
}

interface ThemeColors {
  primary: string;
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  notification: string;
  error: string;
  success: string;
  warning: string;
  surface: string;
  surfaceVariant: string;
  onSurface: string;
  onSurfaceVariant: string;
  accent: string;
}

const lightColors: ThemeColors = {
  primary: "#6200EE",
  background: "#F5F5F5",
  card: "#FFFFFF",
  text: "#1A1A1A",
  textSecondary: "#666666",
  border: "#E0E0E0",
  notification: "#FF4081",
  error: "#B00020",
  success: "#4CAF50",
  warning: "#FF9800",
  surface: "#FFFFFF",
  surfaceVariant: "#F0F0F0",
  onSurface: "#1A1A1A",
  onSurfaceVariant: "#666666",
  accent: "#03DAC6",
};

const darkColors: ThemeColors = {
  primary: "#BB86FC",
  background: "#121212",
  card: "#1E1E1E",
  text: "#FFFFFF",
  textSecondary: "#B0B0B0",
  border: "#2C2C2C",
  notification: "#FF4081",
  error: "#CF6679",
  success: "#81C784",
  warning: "#FFB74D",
  surface: "#1E1E1E",
  surfaceVariant: "#2C2C2C",
  onSurface: "#FFFFFF",
  onSurfaceVariant: "#B0B0B0",
  accent: "#03DAC6",
};

const defaultSettings: AppSettings = {
  theme: "system",
  language: "en",
  biometricLockEnabled: false,
  notificationsEnabled: true,
  defaultReminderTime: "09:00",
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const systemColorScheme = useColorScheme();
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await getAppSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  const getEffectiveTheme = (): ThemeMode => {
    if (settings.theme === "system") {
      return systemColorScheme === "dark" ? "dark" : "light";
    }
    return settings.theme;
  };

  const setThemeMode = async (mode: "light" | "dark" | "system") => {
    const newSettings = { ...settings, theme: mode };
    setSettings(newSettings);
    await saveAppSettings({ theme: mode });
  };

  const updateSettings = async (updates: Partial<AppSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await saveAppSettings(updates);
  };

  const theme = getEffectiveTheme();
  const colors = theme === "dark" ? darkColors : lightColors;

  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        settings,
        setThemeMode,
        updateSettings,
        colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
