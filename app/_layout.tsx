import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorState } from '@/components/common';
import { DATABASE_NAME, initializeDatabase } from '@/database/database';
import { translate } from '@/i18n';
import { LanguageProvider, useI18n } from '@/i18n/LanguageProvider';
import { clearDrafts } from '@/services/imageService';
import { installWebPolyfills } from '@/services/webPolyfills';
import { ThemeProvider, colors, fontFamily } from '@/theme';

installWebPolyfills();

export default function RootLayout() {
  const [dbError, setDbError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    clearDrafts(); // leftover temp photos from an interrupted edit
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar style="dark" />
          {dbError ? (
            <View style={styles.root}>
              <ErrorState
                title={translate('db.openFailed')}
                message={dbError.message}
                onRetry={() => {
                  setDbError(null);
                  setAttempt((n) => n + 1);
                }}
              />
            </View>
          ) : (
            <SQLiteProvider key={attempt} databaseName={DATABASE_NAME} onInit={initializeDatabase} onError={setDbError}>
              <LanguageProvider>
                <AppNavigator />
              </LanguageProvider>
            </SQLiteProvider>
          )}
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Root stack; lives inside LanguageProvider so screen titles follow the chosen language. */
function AppNavigator() {
  const { t } = useI18n();
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: fontFamily.serif, color: colors.text },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-book" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="book/[id]" options={{ title: '' }} />
      <Stack.Screen name="book/edit/[id]" options={{ title: t('nav.editBook') }} />
      <Stack.Screen name="log-reading" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="shelves" options={{ title: t('common.manageShelves') }} />
            <Stack.Screen name="shelf-form" options={{ presentation: 'modal', headerShown: false }} />
      <Stack.Screen name="camera" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade' }} />
      <Stack.Screen
        name="image-editor"
        options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false, animation: 'fade' }}
      />
      <Stack.Screen name="+not-found" options={{ title: t('nav.notFound') }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
