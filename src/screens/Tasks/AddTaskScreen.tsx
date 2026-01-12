import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme, useTask } from "../../context";
import { RootStackParamList } from "../../types";
import { Button, InputField, DatePicker } from "../../components";
import { t } from "../../localization";
import { getTodayString } from "../../utils/formatting";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "AddTask">;
type RouteProps = RouteProp<RootStackParamList, "AddTask">;

export const AddTaskScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { addTask } = useTask();

  const initialDate = route.params?.date || getTodayString();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(initialDate);
  const [category, setCategory] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string }>({});

  const validate = (): boolean => {
    const newErrors: { title?: string } = {};

    if (!title.trim()) {
      newErrors.title = t("errors.titleRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await addTask({
        title: title.trim(),
        description: description.trim() || undefined,
        date,
        category: category.trim() || undefined,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert(t("common.error"), t("errors.savingFailed"));
      console.error(error)
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <InputField
          label={t("tasks.taskTitle")}
          value={title}
          onChangeText={setTitle}
          placeholder={t("tasks.taskTitle")}
          error={errors.title}
          maxLength={100}
        />

        <InputField
          label={t("tasks.taskDescription")}
          value={description}
          onChangeText={setDescription}
          placeholder={t("tasks.taskDescription")}
          multiline
          numberOfLines={4}
          maxLength={500}
        />

        <InputField
          label={t("tasks.taskCategory")}
          value={category}
          onChangeText={setCategory}
          placeholder={t("tasks.taskCategory")}
          maxLength={50}
        />

        <View style={styles.dateSection}>
          <Button
            title={`${t("tasks.taskDate")}: ${date}`}
            onPress={() => setShowDatePicker(!showDatePicker)}
            variant="outline"
            fullWidth
          />
        </View>

        {showDatePicker && (
          <DatePicker
            selectedDate={date}
            onDateSelect={(newDate) => {
              setDate(newDate);
              setShowDatePicker(false);
            }}
          />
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
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  dateSection: {
    marginVertical: 16,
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
