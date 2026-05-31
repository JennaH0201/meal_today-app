import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';

// Control screen navigation based on login status
function RootLayoutNav() {
  const {token, isLoading} = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inTabsGroup = segments[0] === '(tabs)';

    // if user access without login, go to login page.
    if (!token && inTabsGroup){
      router.replace('/login');
    } else if (token && !inTabsGroup) {
      // if user access with login, go to diary page.
      router.replace('/(tabs)/diary');
    }
  }, [token, segments, isLoading]);

  return (
    <Stack screenOptions={{headerShown: false}}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  )
}