import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme, useTask } from "../../context";
import { RootStackParamList } from "../../types";
import {
  LoadingSpinner,
  EmptyState,
  TaskItem,
  DatePicker,
} from "../../components";
import { t } from "../../localization";
import { getTodayString, getRelativeDateString } from "../../utils/formatting";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const TasksScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const {
    tasks,
    isLoading,
    selectedDate,
    setSelectedDate,
    loadTasksForDate,
    toggleComplete,
    removeTask,
    getTaskDates,
  } = useTask();

  const [showCalendar, setShowCalendar] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [markedDates, setMarkedDates] = useState<{
    [key: string]: { marked: boolean; dotColor: string };
  }>({});

  useFocusEffect(
    useCallback(() => {
      loadTasksForDate(selectedDate);
      loadMarkedDates();
    }, [selectedDate])
  );

  const loadMarkedDates = async () => {
    const dates = await getTaskDates();
    const marked: { [key: string]: { marked: boolean; dotColor: string } } = {};
    dates.forEach((date) => {
      marked[date] = { marked: true, dotColor: colors.primary };
    });
    setMarkedDates(marked);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasksForDate(selectedDate);
    await loadMarkedDates();
    setRefreshing(false);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setShowCalendar(false);
  };

  const handleTaskPress = (taskId: string) => {
    navigation.navigate("TaskDetails", { taskId });
  };

  const handleToggleComplete = async (taskId: string) => {
    await toggleComplete(taskId);
  };

  const handleDeleteTask = async (taskId: string) => {
    await removeTask(taskId);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => setShowCalendar(!showCalendar)}
        style={[styles.dateButton, { backgroundColor: colors.surface }]}
      >
        <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        <Text style={[styles.dateText, { color: colors.text }]}>
          {getRelativeDateString(selectedDate)}
        </Text>
        <Ionicons
          name={showCalendar ? "chevron-up" : "chevron-down"}
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => handleDateSelect(getTodayString())}
        style={[styles.todayButton, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.todayText}>{t("common.today")}</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading && !refreshing) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}

      {showCalendar && (
        <DatePicker
          selectedDate={selectedDate}
          onDateSelect={handleDateSelect}
          markedDates={markedDates}
        />
      )}

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onPress={() => handleTaskPress(item.id)}
            onToggleComplete={() => handleToggleComplete(item.id)}
            onDelete={() => handleDeleteTask(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={t("tasks.noTasks")}
            subtitle={t("tasks.noTasksHint")}
            icon={
              <Ionicons
                name="checkbox-outline"
                size={64}
                color={colors.textSecondary}
              />
            }
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={
          tasks.length === 0 ? styles.emptyList : styles.list
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate("AddTask", { date: selectedDate })}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginRight: 12,
  },
  dateText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  todayButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  todayText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  list: {
    paddingBottom: 100,
  },
  emptyList: {
    flex: 1,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
