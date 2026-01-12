import React, { useState, useEffect } from "react";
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
import {
  Button,
  InputField,
  DatePicker,
  MoodSelector,
  LoadingSpinner,
} from "../../components";
import { t } from "../../localization";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "EditDiary"
>;
type RouteProps = RouteProp<RootStackParamList, "EditDiary">;

export const EditDiaryScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { getEntry, editEntry } = useDiary();

  const { entryId } = route.params;

  const [content, setContent] = useState("");
  const [date, setDate] = useState("");
  const [mood, setMood] = useState<Mood | undefined>();
  const [tags, setTags] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<{ content?: string }>({});

  useEffect(() => {
    loadEntry();
  }, [entryId]);

  const loadEntry = async () => {
    setIsLoading(true);
    try {
      const entry = await getEntry(entryId);
      if (entry) {
        setContent(entry.content);
        setDate(entry.date);
        setMood(entry.mood);
        setTags(entry.tags?.join(", ") || "");
        setImages(entry.images || []);
      }
    } catch (error) {
      console.error("Error loading entry:", error);
      Alert.alert(t("common.error"), "Failed to load entry");
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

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

      await editEntry(entryId, {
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

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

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
          label={t("diary.entryContent")}
          value={content}
          onChangeText={setContent}
          placeholder={t("diary.entryContent")}
          multiline
          numberOfLines={10}
          error={errors.content}
          maxLength={5000}
        />

        <MoodSelector selectedMood={mood} onMoodSelect={setMood} />

        <InputField
          label={t("diary.entryTags")}
          value={tags}
          onChangeText={setTags}
          placeholder="happy, productive, grateful..."
          maxLength={200}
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
          <DatePicker selectedDate={date} onDateSelect={setDate} />
        )}

        <View style={styles.imageSection}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            {t("diary.addImages")}
          </Text>
          <Button
            title="Pick Images"
            onPress={handlePickImage}
            variant="outline"
            fullWidth
          />
          {images.length > 0 && (
            <ScrollView
              horizontal
              style={styles.imageList}
              showsHorizontalScrollIndicator={false}
            >
              {images.map((uri, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri }} style={styles.image} />
                  <TouchableOpacity
                    style={[
                      styles.removeButton,
                      { backgroundColor: colors.error },
                    ]}
                    onPress={() => handleRemoveImage(index)}
                  >
                    <Ionicons name="close" size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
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
    marginVertical: 16,
  },
  imageSection: {
    marginTop: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  imageList: {
    marginTop: 12,
  },
  imageContainer: {
    marginRight: 12,
    position: "relative",
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeButton: {
    position: "absolute",
    top: -8,
    right: -8,
    borderRadius: 12,
    width: 24,
    height: 24,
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
