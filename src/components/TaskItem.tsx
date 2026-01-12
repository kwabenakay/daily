import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context";
import { Task } from "../types";
import { formatTime } from "../utils/formatting";

interface TaskItemProps {
  task: Task;
  onPress: () => void;
  onToggleComplete: () => void;
  onDelete?: () => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onPress,
  onToggleComplete,
  onDelete,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderLeftColor: task.isCompleted ? colors.success : colors.primary,
        },
      ]}
      activeOpacity={0.7}
    >
      <TouchableOpacity
        onPress={onToggleComplete}
        style={[
          styles.checkbox,
          {
            borderColor: task.isCompleted ? colors.success : colors.border,
            backgroundColor: task.isCompleted ? colors.success : "transparent",
          },
        ]}
      >
        {task.isCompleted && (
          <Ionicons name="checkmark" size={16} color="#FFFFFF" />
        )}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            {
              color: colors.text,
              textDecorationLine: task.isCompleted ? "line-through" : "none",
              opacity: task.isCompleted ? 0.6 : 1,
            },
          ]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        {task.description && (
          <Text
            style={[styles.description, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {task.description}
          </Text>
        )}
        {task.category && (
          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: colors.surfaceVariant },
            ]}
          >
            <Text
              style={[styles.categoryText, { color: colors.textSecondary }]}
            >
              {task.category}
            </Text>
          </View>
        )}
      </View>

      {onDelete && (
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      )}

      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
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
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 6,
  },
  categoryText: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
    marginRight: 4,
  },
});
