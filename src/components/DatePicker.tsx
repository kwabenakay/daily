import React from "react";
import { View, StyleSheet, Keyboard } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { useTheme } from "../context";

interface DatePickerProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
  markedDates?: { [date: string]: { marked?: boolean; dotColor?: string } };
  minDate?: string;
  maxDate?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  selectedDate,
  onDateSelect,
  markedDates = {},
  minDate,
  maxDate,
}) => {
  const { colors } = useTheme();

  const handleDayPress = (day: DateData) => {
    Keyboard?.dismiss();
    onDateSelect(day.dateString);
  };

  // Merge selected date with marked dates
  const allMarkedDates = {
    ...markedDates,
    [selectedDate]: {
      ...(markedDates[selectedDate] || {}),
      selected: true,
      selectedColor: colors.primary,
    },
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Calendar
        current={selectedDate}
        onDayPress={handleDayPress}
        markedDates={allMarkedDates}
        minDate={minDate}
        maxDate={maxDate}
        theme={{
          backgroundColor: colors.card,
          calendarBackground: colors.card,
          textSectionTitleColor: colors.textSecondary,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: "#FFFFFF",
          todayTextColor: colors.primary,
          dayTextColor: colors.text,
          textDisabledColor: colors.textSecondary + "50",
          dotColor: colors.primary,
          selectedDotColor: "#FFFFFF",
          arrowColor: colors.primary,
          monthTextColor: colors.text,
          indicatorColor: colors.primary,
          textDayFontWeight: "400",
          textMonthFontWeight: "bold",
          textDayHeaderFontWeight: "600",
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 13,
        }}
        enableSwipeMonths
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: "hidden",
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});
