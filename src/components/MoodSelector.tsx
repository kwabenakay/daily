import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context";
import { Mood } from "../types";
import { t } from "../localization";

interface MoodSelectorProps {
  selectedMood?: Mood;
  onSelect: (mood: Mood) => void;
}

const moods: { mood: Mood; icon: string; color: string }[] = [
  { mood: "happy", icon: "happy-outline", color: "#FFD700" },
  { mood: "excited", icon: "flash-outline", color: "#FF6347" },
  { mood: "calm", icon: "leaf-outline", color: "#98FB98" },
  { mood: "neutral", icon: "remove-outline", color: "#A9A9A9" },
  { mood: "tired", icon: "moon-outline", color: "#9370DB" },
  { mood: "anxious", icon: "alert-outline", color: "#DDA0DD" },
  { mood: "sad", icon: "sad-outline", color: "#6495ED" },
  { mood: "angry", icon: "flame-outline", color: "#FF4500" },
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({
  selectedMood,
  onSelect,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>
        {t("diary.entryMood")}
      </Text>
      <View style={styles.moodsGrid}>
        {moods.map(({ mood, icon, color }) => (
          <TouchableOpacity
            key={mood}
            onPress={() => onSelect(mood)}
            style={[
              styles.moodButton,
              {
                backgroundColor:
                  selectedMood === mood ? color + "30" : colors.surfaceVariant,
                borderColor: selectedMood === mood ? color : "transparent",
              },
            ]}
          >
            <Ionicons
              name={icon as any}
              size={24}
              color={selectedMood === mood ? color : colors.textSecondary}
            />
            <Text
              style={[
                styles.moodLabel,
                {
                  color: selectedMood === mood ? color : colors.textSecondary,
                },
              ]}
            >
              {t(`moods.${mood}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  moodsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  moodButton: {
    width: "23%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
  },
  moodLabel: {
    fontSize: 10,
    marginTop: 4,
    textAlign: "center",
  },
});
