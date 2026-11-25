import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '@/lib/auth';
import { syncReminders } from '@/lib/homeReminders';
import { NarratorProvider } from '@/lib/narrator';
import { ReadingProvider, useReading } from '@/lib/readingPreferences';
import { colors, font } from '@/theme';

function Gate() {
  const { scale } = useReading();
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) void syncReminders(null, []).catch(() => {});
    const inLogin = (segments[0] as string) === 'login';
    const inAccessibility = (segments[0] as string) === 'accessibility';
    if (!session && !inLogin && !inAccessibility) router.replace('/login' as never);
    else if (session && inLogin) router.replace('/' as never);
  }, [session, loading, segments, router]);

  if (loading) {
    return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg }}><ActivityIndicator color={colors.primary} size="large" /></View>;
  }
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{
        contentStyle: { backgroundColor: colors.bg },
        headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: font.bold, color: colors.text, fontSize: Math.round(17 * scale) }, headerShadowVisible: false,
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="guide/[id]" options={{ title: 'Guia', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="accessibility" options={{ title: 'Acessibilidade', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="history" options={{ title: 'Conversas', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="house/[tool]" options={{ headerBackTitle: 'Voltar' }} />
      </Stack>
    </>
  );
}

export default function Root() {
  const [loaded, error] = useFonts({ Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return <AuthProvider><ReadingProvider><NarratorProvider><Gate /></NarratorProvider></ReadingProvider></AuthProvider>;
}
