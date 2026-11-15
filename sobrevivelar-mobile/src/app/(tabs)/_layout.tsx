import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { colors } from '@/theme';

const icon = (e: string) => () => <Text style={{ fontSize: 20 }}>{e}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: colors.primary }, headerTintColor: '#fff',
      tabBarActiveTintColor: colors.primary,
    }}>
      <Tabs.Screen name="index" options={{ title: 'Buscar', tabBarIcon: icon('🔎') }} />
      <Tabs.Screen name="chat" options={{ title: 'Assistente', tabBarIcon: icon('💬') }} />
      <Tabs.Screen name="history" options={{ title: 'Conversas', tabBarIcon: icon('🕘') }} />
    </Tabs>
  );
}
