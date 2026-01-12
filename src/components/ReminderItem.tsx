import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context";
import { Reminder, Task } from "../types";
import { formatTime, formatDateTime } from "../utils/formatting";
import { t } from "../localization";

interface ReminderItemProps {
  reminder: Reminder;
  task?: Task;
  onPress?: () => void;
  onDelete?: () => void;
}

export const ReminderItem: React.FC<ReminderItemProps> = ({
  reminder,
  task,
  onPress,
  onDelete,
}) => {
  const { colors } = useTheme();

  const getTimeDisplay = () => {
    if (reminder.type === "exact" && reminder.exactTime) {
      return formatDateTime(reminder.exactTime);
    }
    if (reminder.type === "vague" && reminder.startTime && reminder.endTime) {
      return `${formatTime(reminder.startTime)} - ${formatTime(reminder.endTime)}`;
    }
    return "No time set";
  };

  const getStatusColor = () => {
    if (reminder.isTriggered) return colors.textSecondary;

    const now = new Date();
    const targetTime = reminder.exactTime
      ? new Date(reminder.exactTime)
      : reminder.startTime
        ? new Date(reminder.startTime)
        : null;

    if (targetTime && targetTime < now) {
      return colors.error;
    }
    return colors.success;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={[styles.container, { backgroundColor: colors.card }]}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: getStatusColor() + "20" },
        ]}
      >
        <Ionicons
          name={reminder.type === "exact" ? "alarm-outline" : "time-outline"}
          size={24}
          color={getStatusColor()}
        />
      </View>

      <View style={styles.content}>
        {task && (
          <Text
            style={[styles.taskTitle, { color: colors.text }]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
        )}
        <Text style={[styles.time, { color: colors.textSecondary }]}>
          {reminder.type === "exact"
            ? t("reminders.triggerAt")
            : t("reminders.triggerBetween")}
          : {getTimeDisplay()}
        </Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Text style={[styles.typeText, { color: colors.primary }]}>
              {reminder.type === "exact"
                ? t("reminders.exactTime")
                : t("reminders.vagueTime")}
            </Text>
          </View>
          <Text
            style={[
              styles.statusText,
              {
                color: reminder.isTriggered
                  ? colors.textSecondary
                  : colors.success,
              },
            ]}
          >
            {reminder.isTriggered
              ? t("reminders.triggered")
              : t("reminders.pending")}
          </Text>
        </View>
      </View>

      {onDelete && (
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  time: {
    fontSize: 14,
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  typeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  deleteButton: {
    padding: 8,
  },
});
