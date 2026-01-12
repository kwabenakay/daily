import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context";
import { DiaryEntry, Mood } from "../types";
import { formatDateShort, getRelativeDateString } from "../utils/formatting";
import { t } from "../localization";

interface DiaryEntryItemProps {
  entry: DiaryEntry;
  onPress: () => void;
  onDelete?: () => void;
}

const moodIcons: Record<Mood, string> = {
  happy: "happy-outline",
  sad: "sad-outline",
  neutral: "remove-outline",
  excited: "flash-outline",
  anxious: "alert-outline",
  calm: "leaf-outline",
  angry: "flame-outline",
  tired: "moon-outline",
};

const moodColors: Record<Mood, string> = {
  happy: "#FFD700",
  sad: "#6495ED",
  neutral: "#A9A9A9",
  excited: "#FF6347",
  anxious: "#DDA0DD",
  calm: "#98FB98",
  angry: "#FF4500",
  tired: "#9370DB",
};

export const DiaryEntryItem: React.FC<DiaryEntryItemProps> = ({
  entry,
  onPress,
  onDelete,
}) => {
  const { colors } = useTheme();

  const renderMoodIcon = () => {
    if (!entry.mood) return null;
    const iconName = moodIcons[entry.mood] || "ellipse-outline";
    const moodColor = moodColors[entry.mood] || colors.textSecondary;

    return (
      <View style={[styles.moodBadge, { backgroundColor: moodColor + "20" }]}>
        <Ionicons name={iconName as any} size={16} color={moodColor} />
        <Text style={[styles.moodText, { color: moodColor }]}>
          {t(`moods.${entry.mood}`)}
        </Text>
      </View>
    );
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.container, { backgroundColor: colors.card }]}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.date, { color: colors.primary }]}>
            {getRelativeDateString(entry.date)}
          </Text>
          <Text style={[styles.dateSmall, { color: colors.textSecondary }]}>
            {formatDateShort(entry.date)}
          </Text>
        </View>
        {renderMoodIcon()}
      </View>

      <Text style={[styles.content, { color: colors.text }]} numberOfLines={3}>
        {entry.content}
      </Text>

      {entry.images && entry.images.length > 0 && (
        <View style={styles.imagesRow}>
          {entry.images.slice(0, 3).map((uri, index) => (
            <Image key={index} source={{ uri }} style={styles.thumbnail} />
          ))}
          {entry.images.length > 3 && (
            <View
              style={[
                styles.moreImages,
                { backgroundColor: colors.surfaceVariant },
              ]}
            >
              <Text style={{ color: colors.textSecondary }}>
                +{entry.images.length - 3}
              </Text>
            </View>
          )}
        </View>
      )}

      {entry.tags && entry.tags.length > 0 && (
        <View style={styles.tagsRow}>
          {entry.tags.slice(0, 4).map((tag, index) => (
            <View
              key={index}
              style={[styles.tag, { backgroundColor: colors.surfaceVariant }]}
            >
              <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                #{tag}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.footer}>
        {onDelete && (
          <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </TouchableOpacity>
        )}
        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  date: {
    fontSize: 16,
    fontWeight: "600",
  },
  dateSmall: {
    fontSize: 12,
    marginTop: 2,
  },
  moodBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moodText: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 4,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  imagesRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  thumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 8,
  },
  moreImages: {
    width: 50,
    height: 50,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  deleteButton: {
    padding: 8,
    marginRight: 8,
  },
});
