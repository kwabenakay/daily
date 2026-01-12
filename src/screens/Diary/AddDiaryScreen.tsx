import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme, useDiary } from "../../context";
import { RootStackParamList, Mood } from "../../types";
import { Button, InputField, DatePicker, MoodSelector } from "../../components";
import { t } from "../../localization";
import { getTodayString } from "../../utils/formatting";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "AddDiary">;
type RouteProps = RouteProp<RootStackParamList, "AddDiary">;

export const AddDiaryScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { addEntry } = useDiary();

  const initialDate = route.params?.date || getTodayString();

  const [content, setContent] = useState("");
  const [date, setDate] = useState(initialDate);
  const [mood, setMood] = useState<Mood | undefined>();
  const [tags, setTags] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ content?: string }>({});

  const validate = (): boolean => {
    const newErrors: { content?: string } = {};

    if (!content.trim()) {
      newErrors.content = t("errors.contentRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert("Permission Required", "Please allow access to your photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const newImages = result.assets.map((asset) => asset.uri);
      setImages((prev) => [...prev, ...newImages]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const tagList = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      await addEntry({
        date,
        content: content.trim(),
        mood,
        tags: tagList.length > 0 ? tagList : undefined,
        images: images.length > 0 ? images : undefined,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert(t("common.error"), t("errors.savingFailed"));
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

        <InputField
          label={t("diary.entryContent")}
          value={content}
          onChangeText={setContent}
          placeholder={t("diary.entryContent")}
          multiline
          numberOfLines={8}
          error={errors.content}
        />

        <MoodSelector selectedMood={mood} onSelect={setMood} />

        <InputField
          label={t("diary.entryTags")}
          value={tags}
          onChangeText={setTags}
          placeholder="work, personal, ideas..."
        />

        <View style={styles.imagesSection}>
          <Text style={[styles.imagesLabel, { color: colors.text }]}>
            {t("diary.addImages")}
          </Text>
          <View style={styles.imagesGrid}>
            {images.map((uri, index) => (
              <View key={index} style={styles.imageContainer}>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity
                  onPress={() => handleRemoveImage(index)}
                  style={[
                    styles.removeButton,
                    { backgroundColor: colors.error },
                  ]}
                >
                  <Ionicons name="close" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity
              onPress={handlePickImage}
              style={[styles.addImageButton, { borderColor: colors.border }]}
            >
              <Ionicons
                name="camera-outline"
                size={32}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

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
    marginBottom: 16,
  },
  imagesSection: {
    marginVertical: 16,
  },
  imagesLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  imagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  imageContainer: {
    width: 80,
    height: 80,
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 8,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addImageButton: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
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
