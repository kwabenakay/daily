import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  useNavigation,
  useRoute,
  RouteProp,
  useFocusEffect,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme, useTask, useReminder } from "../../context";
import { RootStackParamList, Task, Reminder } from "../../types";
import { Button, LoadingSpinner, ReminderItem } from "../../components";
import { t } from "../../localization";
import { formatDateForDisplay } from "../../utils/formatting";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "TaskDetails"
>;
type RouteProps = RouteProp<RootStackParamList, "TaskDetails">;

export const TaskDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { getTask, toggleComplete, removeTask } = useTask();
  const { loadRemindersForTask, removeReminder } = useReminder();

  const { taskId } = route.params;
  const [task, setTask] = useState<Task | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const taskData = await getTask(taskId);
      setTask(taskData);

      const taskReminders = await loadRemindersForTask(taskId);
      setReminders(taskReminders);
    } catch (error) {
      console.error("Error loading task:", error);
    } finally {
      setIsLoading(false);
    }
  }, [taskId, getTask, loadRemindersForTask]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleToggleComplete = async () => {
    if (!task) return;
    const updated = await toggleComplete(task.id);
    if (updated) {
      setTask(updated);
    }
  };

  const handleDelete = () => {
    Alert.alert(t("tasks.deleteTask"), t("tasks.deleteTaskConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          await removeTask(taskId);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleDeleteReminder = async (reminderId: string) => {
    Alert.alert(
      t("reminders.deleteReminder"),
      t("reminders.deleteReminderConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            await removeReminder(reminderId);
            setReminders((prev) => prev.filter((r) => r.id !== reminderId));
          },
        },
      ]
    );
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {t("errors.loadingFailed")}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.header}>
          <View style={styles.statusContainer}>
            <TouchableOpacity
              onPress={handleToggleComplete}
              style={[
                styles.checkbox,
                {
                  borderColor: task.isCompleted
                    ? colors.success
                    : colors.border,
                  backgroundColor: task.isCompleted
                    ? colors.success
                    : "transparent",
                },
              ]}
            >
              {task.isCompleted && (
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
            <Text
              style={[
                styles.statusText,
                { color: task.isCompleted ? colors.success : colors.warning },
              ]}
            >
              {task.isCompleted ? t("tasks.completed") : t("tasks.pending")}
            </Text>
          </View>
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash-outline" size={24} color={colors.error} />
          </TouchableOpacity>
        </View>

        <Text
          style={[
            styles.title,
            {
              color: colors.text,
              textDecorationLine: task.isCompleted ? "line-through" : "none",
            },
          ]}
        >
          {task.title}
        </Text>

        {task.description && (
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {task.description}
          </Text>
        )}

        <View style={styles.metaRow}>
          <Ionicons
            name="calendar-outline"
            size={18}
            color={colors.textSecondary}
          />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            {formatDateForDisplay(task.date)}
          </Text>
        </View>

        {task.category && (
          <View style={styles.metaRow}>
            <Ionicons
              name="folder-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {task.category}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t("reminders.title")}
          </Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("AddReminder", { taskId: task.id })
            }
            style={[styles.addButton, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {reminders.length === 0 ? (
          <Text style={[styles.noReminders, { color: colors.textSecondary }]}>
            {t("reminders.noReminders")}
          </Text>
        ) : (
          reminders.map((reminder) => (
            <ReminderItem
              key={reminder.id}
              reminder={reminder}
              task={task}
              onDelete={() => handleDeleteReminder(reminder.id)}
            />
          ))
        )}
      </View>

      <View style={styles.actions}>
        <Button
          title={t("tasks.editTask")}
          onPress={() => navigation.navigate("EditTask", { taskId: task.id })}
          fullWidth
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  metaText: {
    fontSize: 14,
    marginLeft: 8,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  noReminders: {
    textAlign: "center",
    padding: 16,
    fontSize: 14,
  },
  actions: {
    marginTop: 16,
  },
  errorText: {
    textAlign: "center",
    fontSize: 16,
    marginTop: 32,
  },
});
