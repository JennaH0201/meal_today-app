import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text, TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MealSection from '../../components/MealSection';
import { useAuth } from '../../context/AuthContext';
import { deleteLog, getEntriesByDate, getLogs } from '../../services/DiaryService';

/**
 * DiaryScreen - main calendier + meal screen
 * Show breakfast, lunch, and dinner records for the selected date.
 */
export default function DiaryScreen() {
  const { token, user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [entry, setEntry] = useState(null);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Change the date to DD-MM-YYYY format (API)
  const formatDate = (date) => {
    const d = date.getDate().toString().padStart(2, '0');
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const y = date.getFullYear();
    return `${d}-${m}-${y}`;
  };

  const formatDisplayDate = (date) => {
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  // Entry of the selected date + Call log
  const loadEntry = async (date) => {
    setIsLoading(true);
    setError(null);
    try {
      const entryData = await getEntriesByDate(token, formatDate(date));
      setEntry(entryData);
      const logsData = await getLogs(token, entryData._id);
      setLogs(logsData);
    } catch (err) {
      // Show error message when API failed
      setError('Unable to load data. Please check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  // Data load auto when the data changed.
  useEffect(() => {
    loadEntry(selectedDate);
  }, [selectedDate]);



  // 로그 삭제
  const handleDeleteLog = async (logId) => {
    try {
      await deleteLog(token, entry._id, logId);
      // 삭제 후 로그 새로고침
      const logsData = await getLogs(token, entry._id);
      setLogs(logsData);
    } catch (err) {
      setError('삭제에 실패했습니다.');
    }
  };

  //Move date
  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  // Log filtering food type
  const getLogsByMealType = (mealType) =>
    logs.filter(log => log.mealType === mealType);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="auto" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🍽️ Meal Today</Text>
      </View>

      {/* Date Navi */}
      <View style={styles.dateNav}>
        <TouchableOpacity onPress={() => changeDate(-1)}>
          <Text style={styles.arrow}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowModal(true)}>
          <Text style={styles.dateText}>{formatDisplayDate(selectedDate)}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => changeDate(1)}>
          <Text style={styles.arrow}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Error message */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={() => loadEntry(selectedDate)}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Loading */}
      {isLoading ? (
        <ActivityIndicator size="large" color="#2D6A4F" style={styles.loader} />
      ) : (
        <ScrollView style={styles.scrollView}>
          {/* breakfast/lunch/dinner */}
          <MealSection
            mealType="breakfast"
            title="🌅 Breakfast"
            logs={getLogsByMealType('breakfast')}
            entryId={entry?._id}
            onLogAdded={() => loadEntry(selectedDate)}
            onLogDeleted={handleDeleteLog}
          />
          <MealSection
            mealType="lunch"
            title="⭐ Lunch"
            logs={getLogsByMealType('lunch')}
            entryId={entry?._id}
            onLogAdded={() => loadEntry(selectedDate)}
            onLogDeleted={handleDeleteLog}
          />
          <MealSection
            mealType="dinner"
            title="🌙 Dinner"
            logs={getLogsByMealType('dinner')}
            entryId={entry?._id}
            onLogAdded={() => loadEntry(selectedDate)}
            onLogDeleted={handleDeleteLog}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D6A4F',
  },
  dateNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  arrow: {
    fontSize: 18,
    color: '#2D6A4F',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  errorBox: {
    backgroundColor: '#FFE5E5',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  retryText: {
    color: '#2D6A4F',
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    marginBottom: 8,
  },

  loader: {
    marginTop: 40,
  },
  scrollView: {
    paddingHorizontal: 16,
  },
});