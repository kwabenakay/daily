import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaperProvider, MD3DarkTheme, MD3LightTheme } from "react-native-paper";

import { initializeDatabase } from "./src/database";
import {
  ThemeProvider,
  TaskProvider,
  DiaryProvider,
  ReminderProvider,
  useTheme,
} from "./src/context";
import { RootStackParamList, MainTabParamList } from "./src/types";
import { t } from "./src/localization";
import { setupNotificationListeners } from "./src/notifications";

// Screens
import {
  TasksScreen,
  AddTaskScreen,
  EditTaskScreen,
  TaskDetailsScreen,
} from "./src/screens/Tasks";
import {
  DiaryScreen,
  AddDiaryScreen,
  EditDiaryScreen,
  DiaryDetailsScreen,
} from "./src/screens/Diary";
import { RemindersScreen, AddReminderScreen } from "./src/screens/Reminders";
import { SettingsScreen } from "./src/screens/Settings";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabs: React.FC = () => {
  const { colors, theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case "Tasks":
              iconName = focused ? "checkbox" : "checkbox-outline";
              break;
            case "Diary":
              iconName = focused ? "book" : "book-outline";
              break;
            case "Reminders":
              iconName = focused ? "notifications" : "notifications-outline";
              break;
            case "SettingsTab":
              iconName = focused ? "settings" : "settings-outline";
              break;
            default:
              iconName = "ellipse";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      })}
    >
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{ title: t("tabs.tasks") }}
      />
      <Tab.Screen
        name="Diary"
        component={DiaryScreen}
        options={{ title: t("tabs.diary") }}
      />
      <Tab.Screen
        name="Reminders"
        component={RemindersScreen}
        options={{ title: t("tabs.reminders") }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{ title: t("tabs.settings") }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { colors, theme } = useTheme();

  const navigationTheme = {
    dark: theme === "dark",
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.notification,
    },
    fonts: {
      regular: {
        fontFamily: "System",
        fontWeight: "400" as const,
      },
      medium: {
        fontFamily: "System",
        fontWeight: "500" as const,
      },
      bold: {
        fontFamily: "System",
        fontWeight: "700" as const,
      },
      heavy: {
        fontFamily: "System",
        fontWeight: "900" as const,
      },
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddTask"
          component={AddTaskScreen}
          options={{ title: t("tasks.addTask") }}
        />
        <Stack.Screen
          name="EditTask"
          component={EditTaskScreen}
          options={{ title: t("tasks.editTask") }}
        />
        <Stack.Screen
          name="TaskDetails"
          component={TaskDetailsScreen}
          options={{ title: t("tasks.title") }}
        />
        <Stack.Screen
          name="AddDiary"
          component={AddDiaryScreen}
          options={{ title: t("diary.addEntry") }}
        />
        <Stack.Screen
          name="DiaryDetails"
          component={DiaryDetailsScreen}
          options={{ title: t("diary.title") }}
        />
        <Stack.Screen
          name="EditDiary"
          component={EditDiaryScreen}
          options={{ title: t("diary.editEntry") }}
        />
        <Stack.Screen
          name="AddReminder"
          component={AddReminderScreen}
          options={{ title: t("reminders.addReminder") }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const AppContent: React.FC = () => {
  const { theme, colors } = useTheme();

  const paperTheme =
    theme === "dark"
      ? {
          ...MD3DarkTheme,
          colors: {
            ...MD3DarkTheme.colors,
            primary: colors.primary,
            background: colors.background,
            surface: colors.surface,
            error: colors.error,
          },
        }
      : {
          ...MD3LightTheme,
          colors: {
            ...MD3LightTheme.colors,
            primary: colors.primary,
            background: colors.background,
            surface: colors.surface,
            error: colors.error,
          },
        };

  return (
    <PaperProvider theme={paperTheme}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <AppNavigator />
    </PaperProvider>
  );
};

export default function App() {
  const [isDbReady, setIsDbReady] = useState(false);

  useEffect(() => {
    // Initialize database on app start
    const init = async () => {
      try {
        await initializeDatabase();
        console.log("Database initialized");
        setIsDbReady(true);
      } catch (error) {
        console.error("Failed to initialize database:", error);
        // Still set ready to allow app to run with potential errors
        setIsDbReady(true);
      }
    };

    init();

    // Setup notification listeners
    const unsubscribe = setupNotificationListeners(
      (notification) => {
        console.log("Notification received:", notification);
      },
      (response) => {
        console.log("Notification response:", response);
      }
    );

    return unsubscribe;
  }, []);

  // Show loading screen while database initializes
  if (!isDbReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200EE" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <TaskProvider>
            <DiaryProvider>
              <ReminderProvider>
                <AppContent />
              </ReminderProvider>
            </DiaryProvider>
          </TaskProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
});
