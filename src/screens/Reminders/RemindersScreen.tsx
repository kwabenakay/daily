import React, { useCallback, useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme, useReminder } from "../../context";
import { LoadingSpinner, EmptyState, ReminderItem } from "../../components";
import { t } from "../../localization";
import { Task } from "../../types";

export const RemindersScreen: React.FC = () => {
  const { colors } = useTheme();
  const {
    reminders,
    isLoading,
    hasPermission,
    loadReminders,
    removeReminder,
    requestPermissions,
  } = useReminder();

  const [refreshing, setRefreshing] = useState(false);
  const [taskCache, setTaskCache] = useState<{ [key: string]: Task }>({});

  useFocusEffect(
    useCallback(() => {
      loadReminders();
    }, [])
  );

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    if (!hasPermission) {
      await requestPermissions();
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  };

  const handleDeleteReminder = (reminderId: string) => {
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
          },
        },
      ]
    );
  };

  if (isLoading && !refreshing) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!hasPermission && (
        <View
          style={[
            styles.permissionBanner,
            { backgroundColor: colors.warning + "20" },
          ]}
        >
          <Ionicons name="warning-outline" size={20} color={colors.warning} />
          <Text style={[styles.permissionText, { color: colors.warning }]}>
            Notifications are disabled. Enable them in settings.
          </Text>
        </View>
      )}

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReminderItem
            reminder={item}
            task={item.task}
            onDelete={() => handleDeleteReminder(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={t("reminders.noReminders")}
            subtitle={t("reminders.noRemindersHint")}
            icon={
              <Ionicons
                name="notifications-outline"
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
          reminders.length === 0 ? styles.emptyList : styles.list
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
  },
  permissionText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },
  list: {
    paddingBottom: 20,
  },
  emptyList: {
    flex: 1,
  },
});
