import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet, Switch,
    Text, TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

/**
 * SettingsScreen- profile info, notification settings, other settings menu
 */

// Set the noti handler 
// 알림 핸들러 설정 (앱이 포그라운드일 때도 알림 표시)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Bring saved noti settings when the app start
  // 앱 시작 시 저장된 알림 설정 불러오기
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem('notificationsEnabled');
        if (saved !== null) setNotificationsEnabled(JSON.parse(saved));
      } catch (error) {
        console.error('Failed load:', error);
      }
    };
    loadSettings();
  }, []);

  // Setting for notifications - request permission and schedule    
  const scheduleNotifications = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Notification permission is required.');
      return false;
    }

    // Alarm for breakfast at 9am
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🌅 Brekkie Time!',
        body: 'Time to record your breakfast history!',
      },
      trigger: {
        hour: 8,
        minute: 0,
        repeats: true,
      },
    });
    return true;
  };

  // Alarm toggle
  const handleNotificationToggle = async (value) => {
    try {
      if (value) {
        const success = await scheduleNotifications();
        if (!success) return;
        Alert.alert('알림 설정', '아침 8시, 점심 12시, 저녁 6시에 알림이 설정됐어요!');
      } else {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
      setNotificationsEnabled(value);
      // Save noti in AsyncStorage
      await AsyncStorage.setItem('notificationsEnabled', JSON.stringify(value));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Logout with confirmation
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Logout?',
      [
        { text: 'cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="auto" />
      <ScrollView>
        {/* Title */}
        <Text style={styles.title}>Settings</Text>

        {/* Profile section */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.profileRow}>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Noti setting */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification setting</Text>
          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>Alarm</Text>
              <Text style={styles.rowSubtitle}>breakfast 8am</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: '#767577', true: '#2D6A4F' }}
            />
          </View>
        </View>
        
        <View style={styles.section}>
          {['Announcements', 'Help menu', 'Contact us', 'Language setting'].map((item) => (
            <TouchableOpacity key={item} style={styles.row}>
              <Text style={styles.rowTitle}>{item}</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        </ScrollView>
    </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: '#F9F9F9',
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#2D6A4F',
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 8,
    },
    section: {
      backgroundColor: '#fff',
      marginHorizontal: 16,
      marginBottom: 16,
      borderRadius: 12,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    sectionTitle: {
      fontSize: 13,
      color: 'gray',
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
    },
    profileRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
    },
    profileEmail: {
      fontSize: 16,
      color: '#333',
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: '#f0f0f0',
    },
    rowTitle: {
      fontSize: 16,
      color: '#333',
    },
    rowSubtitle: {
      fontSize: 13,
      color: 'gray',
      marginTop: 2,
    },
    arrow: {
      fontSize: 20,
      color: 'gray',
    },
    logoutButton: {
      margin: 16,
      padding: 14,
      backgroundColor: '#FFE5E5',
      borderRadius: 12,
      alignItems: 'center',
    },
    logoutText: {
      color: 'red',
      fontWeight: 'bold',
      fontSize: 16,
    },
  });