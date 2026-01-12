import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  Text,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme, useReminder } from "../../context";
import { RootStackParamList, ReminderType } from "../../types";
import { Button, InputField } from "../../components";
import { t } from "../../localization";
import { parseNaturalTime } from "../../utils/time";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "AddReminder"
>;
type RouteProps = RouteProp<RootStackParamList, "AddReminder">;

export const AddReminderScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { addReminder, requestPermissions } = useReminder();

  const { taskId } = route.params;

  const [reminderType, setReminderType] = useState<ReminderType>("exact");
  const [exactTime, setExactTime] = useState(new Date());
  const [vagueInput, setVagueInput] = useState("");
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    // Request permissions first
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert(
        "Permission Required",
        "Please enable notifications to set reminders."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (reminderType === "exact") {
        // For exact time
        if (exactTime <= new Date()) {
          setError("Please select a future time");
          setIsSubmitting(false);
          return;
        }

        await addReminder({
          taskId,
          type: "exact",
          exactTime: exactTime.toISOString(),
        });
      } else {
        // For vague time
        if (!vagueInput.trim()) {
          setError("Please enter a time description");
          setIsSubmitting(false);
          return;
        }

        const parsed = parseNaturalTime(vagueInput);
        if (!parsed) {
          setError(t("errors.invalidTime"));
          setIsSubmitting(false);
          return;
        }

        if (parsed.type === "exact" && parsed.exactTime) {
          await addReminder({
            taskId,
            type: "exact",
            exactTime: parsed.exactTime.toISOString(),
          });
        } else if (
          parsed.type === "vague" &&
          parsed.startTime &&
          parsed.endTime
        ) {
          await addReminder({
            taskId,
            type: "vague",
            startTime: parsed.startTime.toISOString(),
            endTime: parsed.endTime.toISOString(),
          });
        } else {
          setError(t("errors.invalidTime"));
          setIsSubmitting(false);
          return;
        }
      }

      navigation.goBack();
    } catch (err) {
      Alert.alert(t("common.error"), t("errors.notificationsFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    const eventType = event?.type;

    // On Android, the picker dismisses itself
    if (Platform.OS === "android") {
      setShowTimePicker(false);
      if (eventType === "set" && selectedDate) {
        setExactTime(selectedDate);
      }
      return;
    }

    // iOS handling
    if (eventType === "dismissed") {
      setShowTimePicker(false);
      return;
    }

    if (eventType === "set" && selectedDate) {
      setExactTime(selectedDate);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    const eventType = event?.type;

    setShowDatePicker(false);

    if (eventType === "set" && selectedDate) {
      setExactTime(selectedDate);
      // After selecting date, show time picker
      setTimeout(() => setShowTimePicker(true), 100);
    }
  };

  const showPicker = () => {
    if (Platform.OS === "android") {
      // On Android, show date picker first
      setShowDatePicker(true);
    } else {
      // On iOS, show datetime picker
      setShowTimePicker(true);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.label, { color: colors.text }]}>
        {t("reminders.reminderType")}
      </Text>

      <View style={styles.typeSelector}>
        <TouchableOpacity
          onPress={() => setReminderType("exact")}
          style={[
            styles.typeButton,
            {
              backgroundColor:
                reminderType === "exact" ? colors.primary : colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="alarm-outline"
            size={24}
            color={reminderType === "exact" ? "#FFFFFF" : colors.text}
          />
          <Text
            style={[
              styles.typeText,
              { color: reminderType === "exact" ? "#FFFFFF" : colors.text },
            ]}
          >
            {t("reminders.exactTime")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setReminderType("vague")}
          style={[
            styles.typeButton,
            {
              backgroundColor:
                reminderType === "vague" ? colors.primary : colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="time-outline"
            size={24}
            color={reminderType === "vague" ? "#FFFFFF" : colors.text}
          />
          <Text
            style={[
              styles.typeText,
              { color: reminderType === "vague" ? "#FFFFFF" : colors.text },
            ]}
          >
            {t("reminders.vagueTime")}
          </Text>
        </TouchableOpacity>
      </View>

      {reminderType === "exact" ? (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            {t("reminders.selectTime")}
          </Text>
          <TouchableOpacity
            onPress={showPicker}
            style={[
              styles.timeButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="time-outline" size={24} color={colors.primary} />
            <Text style={[styles.timeText, { color: colors.text }]}>
              {exactTime.toLocaleString()}
            </Text>
          </TouchableOpacity>

          {showDatePicker && Platform.OS === "android" && (
            <DateTimePicker
              value={exactTime}
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={exactTime}
              mode={Platform.OS === "ios" ? "datetime" : "time"}
              display="default"
              onChange={handleTimeChange}
              minimumDate={new Date()}
            />
          )}
        </View>
      ) : (
        <View style={styles.section}>
          <InputField
            label={t("reminders.enterVagueTime")}
            value={vagueInput}
            onChangeText={(text) => {
              setVagueInput(text);
              setError(null);
            }}
            placeholder="e.g., this evening, in 2 hours..."
          />
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            {t("reminders.vagueTimeExamples")}
          </Text>
        </View>
      )}

      {error && (
        <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
      )}

      <View style={styles.buttons}>
        <Button
          title={t("common.cancel")}
          onPress={() => navigation.goBack()}
          variant="outline"
          style={styles.button}
        />
        <Button
          title={t("common.save")}
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={styles.button}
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
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  typeSelector: {
    flexDirection: "row",
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 4,
    borderWidth: 1,
  },
  typeText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  timeButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  timeText: {
    fontSize: 16,
    marginLeft: 12,
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
    lineHeight: 18,
  },
  error: {
    fontSize: 14,
    marginBottom: 16,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
});
