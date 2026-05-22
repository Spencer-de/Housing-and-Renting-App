import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { UserTypeProvider } from './context/UserTypeContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

function AppStack() {
  const { colors } = useTheme();
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="user-type-selection" />
        <Stack.Screen name="(renter-tabs)" />
        <Stack.Screen name="(owner-tabs)" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style={colors.statusBar} />
    </>
  );
}

export default function RootLayout() {
  useFrameworkReady();
  return (
    <ThemeProvider>
      <UserTypeProvider>
        <AppStack />
      </UserTypeProvider>
    </ThemeProvider>
  );
}
