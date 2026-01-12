import React, { useCallback, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme, useDiary } from "../../context";
import { RootStackParamList } from "../../types";
import {
  LoadingSpinner,
  EmptyState,
  DiaryEntryItem,
  DatePicker,
  InputField,
} from "../../components";
import { t } from "../../localization";
import { getTodayString } from "../../utils/formatting";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const DiaryScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const {
    entries,
    isLoading,
    isLocked,
    loadEntries,
    removeEntry,
    search,
    getEntryDates,
    unlock,
  } = useDiary();

  const [showCalendar, setShowCalendar] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<typeof entries | null>(
    null
  );
  const [refreshing, setRefreshing] = useState(false);
  const [markedDates, setMarkedDates] = useState<{
    [key: string]: { marked: boolean; dotColor: string };
  }>({});
  const [selectedDate, setSelectedDate] = useState(getTodayString());

  useFocusEffect(
    useCallback(() => {
      if (!isLocked) {
        loadEntries();
        loadMarkedDates();
      }
    }, [isLocked])
  );

  const loadMarkedDates = async () => {
    const dates = await getEntryDates();
    const marked: { [key: string]: { marked: boolean; dotColor: string } } = {};
    dates.forEach((date) => {
      marked[date] = { marked: true, dotColor: colors.primary };
    });
    setMarkedDates(marked);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    await loadMarkedDates();
    setRefreshing(false);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = await search(query);
      setSearchResults(results);
    } else {
      setSearchResults(null);
    }
  };

  const handleUnlock = async () => {
    await unlock();
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    // Filter entries by date or navigate to add/details entry
    const entryForDate = entries.find((e) => e.date === date);
    if (entryForDate) {
      // Navigate to details screen if entry exists
      navigation.navigate("DiaryDetails", { entryId: entryForDate.id });
    } else {
      navigation.navigate("AddDiary", { date });
    }
    setShowCalendar(false);
  };

  const handleEntryPress = (entryId: string) => {
    // Navigate to details screen
    navigation.navigate("DiaryDetails", { entryId });
  };

  const handleDeleteEntry = async (entryId: string) => {
    await removeEntry(entryId);
  };

  const displayEntries = searchResults ?? entries;

  if (isLocked) {
    return (
      <View
        style={[styles.lockedContainer, { backgroundColor: colors.background }]}
      >
        <Ionicons name="lock-closed" size={64} color={colors.textSecondary} />
        <Text style={[styles.lockedTitle, { color: colors.text }]}>
          {t("settings.biometricLock")}
        </Text>
        <Text style={[styles.lockedSubtitle, { color: colors.textSecondary }]}>
          {t("settings.biometricDescription")}
        </Text>
        <TouchableOpacity
          style={[styles.unlockButton, { backgroundColor: colors.primary }]}
          onPress={handleUnlock}
        >
          <Ionicons name="finger-print" size={24} color="#FFFFFF" />
          <Text style={styles.unlockText}>Unlock</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isLoading && !refreshing) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <InputField
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder={t("diary.searchEntries")}
            style={styles.searchInput}
          />
        </View>
        <TouchableOpacity
          onPress={() => setShowCalendar(!showCalendar)}
          style={[styles.calendarButton, { backgroundColor: colors.surface }]}
        >
          <Ionicons
            name={showCalendar ? "list" : "calendar"}
            size={24}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {showCalendar && (
        <DatePicker
          selectedDate={selectedDate}
          onDateSelect={handleDateSelect}
          markedDates={markedDates}
        />
      )}

      <FlatList
        data={displayEntries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DiaryEntryItem
            entry={item}
            onPress={() => handleEntryPress(item.id)}
            onDelete={() => handleDeleteEntry(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={t("diary.noEntries")}
            subtitle={t("diary.noEntriesHint")}
            icon={
              <Ionicons
                name="book-outline"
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
          displayEntries.length === 0 ? styles.emptyList : styles.list
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() =>
          navigation.navigate("AddDiary", { date: getTodayString() })
        }
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchContainer: {
    flex: 1,
    marginRight: 12,
  },
  searchInput: {
    marginVertical: 0,
  },
  calendarButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingBottom: 100,
  },
  emptyList: {
    flex: 1,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  lockedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  lockedTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  lockedSubtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  unlockButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  unlockText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});
