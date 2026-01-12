import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Alert,
  Image,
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
import { useTheme, useDiary } from "../../context";
import { RootStackParamList, DiaryEntry } from "../../types";
import { Button, LoadingSpinner, DatePicker } from "../../components";
import { t } from "../../localization";
import { formatDateForDisplay, addDays } from "../../utils/formatting";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "DiaryDetails"
>;
type RouteProps = RouteProp<RootStackParamList, "DiaryDetails">;

export const DiaryDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const { getEntry, removeEntry, loadEntryForDate } = useDiary();

  const [entry, setEntry] = useState<DiaryEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const loadData = useCallback(async () => {
    if (!route.params?.entryId) return;

    setIsLoading(true);
    try {
      const entryData = await getEntry(route.params.entryId);
      setEntry(entryData);
    } catch (error) {
      console.error("Error loading entry:", error);
      Alert.alert(t("common.error"), "Failed to load entry");
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [route.params?.entryId, getEntry]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleDateChange = async (newDate: string) => {
    setShowDatePicker(false);
    setIsLoading(true);
    try {
      const entryForDate = await loadEntryForDate(newDate);
      if (entryForDate) {
        setEntry(entryForDate);
        // Update the route params to reflect the new entry
        navigation.setParams({ entryId: entryForDate.id });
      } else {
        // No entry for this date, navigate to add screen
        navigation.replace("AddDiary", { date: newDate });
      }
    } catch (error) {
      console.error("Error loading entry for date:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateDate = async (days: number) => {
    if (!entry) return;

    const currentDate = new Date(entry.date);
    const newDate = addDays(currentDate, days);
    const dateString = newDate.toISOString().split("T")[0];

    await handleDateChange(dateString);
  };

  const handleEdit = () => {
    if (entry) {
      navigation.navigate("EditDiary", { entryId: entry.id });
    }
  };

  const handleDelete = () => {
    if (!entry) return;

    Alert.alert(t("diary.deleteEntry"), t("diary.deleteEntryConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          await removeEntry(entry.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const getMoodEmoji = (mood?: string) => {
    const moodEmojis: { [key: string]: string } = {
      happy: "😊",
      sad: "😢",
      neutral: "😐",
      excited: "🤩",
      anxious: "😰",
      calm: "😌",
      angry: "😠",
      tired: "😴",
    };
    return mood ? moodEmojis[mood] || "😐" : "";
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!entry) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>
          Entry not found
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Date Navigation Header */}
      <View
        style={[
          styles.dateNav,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => handleNavigateDate(-1)}
          style={styles.navButton}
        >
          <Ionicons name="chevron-back" size={24} color={colors.primary} />
          <Text style={[styles.navText, { color: colors.primary }]}>
            Previous
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowDatePicker(!showDatePicker)}
          style={styles.dateButton}
        >
          <Text style={[styles.dateText, { color: colors.text }]}>
            {formatDateForDisplay(entry.date)}
          </Text>
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleNavigateDate(1)}
          style={styles.navButton}
        >
          <Text style={[styles.navText, { color: colors.primary }]}>Next</Text>
          <Ionicons name="chevron-forward" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {showDatePicker && (
        <DatePicker selectedDate={entry.date} onDateSelect={handleDateChange} />
      )}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Mood */}
        {entry.mood && (
          <View
            style={[styles.moodContainer, { backgroundColor: colors.surface }]}
          >
            <Text style={styles.moodEmoji}>{getMoodEmoji(entry.mood)}</Text>
            <Text style={[styles.moodText, { color: colors.text }]}>
              {entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1)}
            </Text>
          </View>
        )}

        {/* Content */}
        <View style={[styles.contentBox, { backgroundColor: colors.surface }]}>
          <Text style={[styles.contentText, { color: colors.text }]}>
            {entry.content}
          </Text>
        </View>

        {/* Tags */}
        {entry.tags && entry.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            <Text style={[styles.tagsLabel, { color: colors.textSecondary }]}>
              Tags:
            </Text>
            <View style={styles.tagsList}>
              {entry.tags.map((tag, index) => (
                <View
                  key={index}
                  style={[
                    styles.tag,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  <Text style={[styles.tagText, { color: colors.primary }]}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Images */}
        {entry.images && entry.images.length > 0 && (
          <View style={styles.imagesContainer}>
            <Text style={[styles.imagesLabel, { color: colors.textSecondary }]}>
              Images:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.imagesList}
            >
              {entry.images.map((uri, index) => (
                <Image
                  key={index}
                  source={{ uri }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Metadata */}
        <View style={styles.metadata}>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            Created: {new Date(entry.createdAt).toLocaleString()}
          </Text>
          {entry.updatedAt !== entry.createdAt && (
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              Updated: {new Date(entry.updatedAt).toLocaleString()}
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View
        style={[
          styles.actions,
          { backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
        <Button
          title={t("common.edit")}
          onPress={handleEdit}
          variant="primary"
          style={styles.actionButton}
        />
        <Button
          title={t("common.delete")}
          onPress={handleDelete}
          variant="danger"
          style={styles.actionButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dateNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  navText: {
    fontSize: 14,
    fontWeight: "600",
    marginHorizontal: 4,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  moodContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  moodEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  moodText: {
    fontSize: 18,
    fontWeight: "600",
  },
  contentBox: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
  },
  tagsContainer: {
    marginBottom: 16,
  },
  tagsLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  tagsList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 14,
    fontWeight: "500",
  },
  imagesContainer: {
    marginBottom: 16,
  },
  imagesLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  imagesList: {
    marginTop: 8,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 12,
    marginRight: 12,
  },
  metadata: {
    marginTop: 8,
    marginBottom: 16,
  },
  metaText: {
    fontSize: 12,
    marginBottom: 4,
  },
  actions: {
    flexDirection: "row",
    padding: 16,
    borderTopWidth: 1,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 32,
  },
});
