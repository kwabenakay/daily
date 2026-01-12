import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { Reminder, Task } from "../types";
import { getRandomTimeInWindow } from "../utils/time";
import {
  updateReminderNotificationId,
  markReminderTriggered,
} from "../database";

// Check if we're running in Expo Go
const isExpoGo = Constants.appOwnership === "expo";

// Configure notification behavior (only if not in Expo Go on Android)
if (!(isExpoGo && Platform.OS === "android")) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Requests notification permissions
 */
export const requestNotificationPermissions = async (): Promise<boolean> => {
  // Skip on Expo Go Android (remote notifications not supported)
  if (isExpoGo && Platform.OS === "android") {
    console.log(
      "Push notifications are not fully supported in Expo Go on Android"
    );
    return true; // Return true to not block the app flow
  }

  if (!Device.isDevice) {
    console.log("Notifications are not available on simulator/emulator");
    return false;
  }

  try {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Failed to get push notification permission");
      return false;
    }

    // Configure for Android
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("reminders", {
        name: "Task Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#6200EE",
      });
    }

    return true;
  } catch (error) {
    console.log("Error requesting notification permissions:", error);
    return false;
  }
};

/**
 * Schedules a notification at an exact time
 */
export const scheduleExactReminder = async (
  date: Date,
  title: string,
  body: string,
  reminderId: string
): Promise<string> => {
  // Skip scheduling in Expo Go on Android
  if (isExpoGo && Platform.OS === "android") {
    console.log("Skipping notification scheduling in Expo Go on Android");
    return `mock-${reminderId}`;
  }

  try {
    const trigger = date;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { reminderId },
        sound: true,
      },
      trigger,
    });

    await updateReminderNotificationId(reminderId, notificationId);

    return notificationId;
  } catch (error) {
    console.log("Error scheduling notification:", error);
    return `error-${reminderId}`;
  }
};

/**
 * Schedules a notification for a vague time window
 * @param startTime Start of the time window
 * @param endTime End of the time window
 * @param useRandom If true, schedules at a random time in the window. Otherwise, schedules at start.
 */
export const scheduleVagueReminder = async (
  startTime: Date,
  endTime: Date,
  title: string,
  body: string,
  reminderId: string,
  useRandom: boolean = false
): Promise<string> => {
  const triggerTime = useRandom
    ? getRandomTimeInWindow(startTime, endTime)
    : startTime;

  return scheduleExactReminder(triggerTime, title, body, reminderId);
};

/**
 * Schedules a reminder based on its type
 */
export const scheduleReminder = async (
  reminder: Reminder,
  task: Task
): Promise<string | null> => {
  const title = "Task Reminder";
  const body = `Time to complete: ${task.title}`;

  if (reminder.type === "exact" && reminder.exactTime) {
    const triggerDate = new Date(reminder.exactTime);

    // Only schedule if the time is in the future
    if (triggerDate > new Date()) {
      return scheduleExactReminder(triggerDate, title, body, reminder.id);
    }
  } else if (
    reminder.type === "vague" &&
    reminder.startTime &&
    reminder.endTime
  ) {
    const startTime = new Date(reminder.startTime);
    const endTime = new Date(reminder.endTime);

    // Only schedule if the end time is in the future
    if (endTime > new Date()) {
      return scheduleVagueReminder(
        startTime,
        endTime,
        title,
        body,
        reminder.id,
        false
      );
    }
  }

  return null;
};

/**
 * Cancels a scheduled notification
 */
export const cancelReminder = async (notificationId: string): Promise<void> => {
  if (isExpoGo && Platform.OS === "android") {
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.log("Error canceling notification:", error);
  }
};

/**
 * Cancels all scheduled notifications
 */
export const cancelAllReminders = async (): Promise<void> => {
  if (isExpoGo && Platform.OS === "android") {
    return;
  }
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.log("Error canceling all notifications:", error);
  }
};

/**
 * Gets all scheduled notifications
 */
export const getScheduledReminders = async () => {
  if (isExpoGo && Platform.OS === "android") {
    return [];
  }
  try {
    return Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.log("Error getting scheduled notifications:", error);
    return [];
  }
};

/**
 * Sets up notification response listener
 */
export const setupNotificationListeners = (
  onNotificationReceived?: (notification: Notifications.Notification) => void,
  onNotificationResponse?: (
    response: Notifications.NotificationResponse
  ) => void
) => {
  // Skip in Expo Go on Android
  if (isExpoGo && Platform.OS === "android") {
    return () => {};
  }

  try {
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        const reminderId = notification.request.content.data
          ?.reminderId as string;
        if (reminderId) {
          markReminderTriggered(reminderId);
        }
        onNotificationReceived?.(notification);
      }
    );

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        onNotificationResponse?.(response);
      });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  } catch (error) {
    console.log("Error setting up notification listeners:", error);
    return () => {};
  }
};

/**
 * Gets the number of pending notifications (for badges)
 */
export const getPendingNotificationCount = async (): Promise<number> => {
  const notifications = await Notifications.getAllScheduledNotificationsAsync();
  return notifications.length;
};

/**
 * Sets the badge count
 */
export const setBadgeCount = async (count: number): Promise<void> => {
  await Notifications.setBadgeCountAsync(count);
};
