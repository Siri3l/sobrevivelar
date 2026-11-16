import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileMenu } from '@/components/ProfileMenu';
import { useReading } from '@/lib/readingPreferences';
import { colors, font } from '@/theme';

const icon = (name: React.ComponentProps<typeof Feather>['name']) =>
  ({ focused }: { focused: boolean }) => (
    <View style={[s.icon, focused && s.active]}>
      <Feather aria-hidden name={name} color={focused ? colors.primary : colors.muted} size={20} />
    </View>
  );

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  const { scale } = useReading();
  const { fontScale } = useWindowDimensions();
  const extra = Math.max(0, Math.round(30 * (scale * fontScale - 1)));
  const [profileOpen, setProfileOpen] = useState(false);
  return (
    <>
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: [s.bar, { height: 62 + bottom + extra }],
      tabBarItemStyle: s.item,
      tabBarLabelStyle: [s.label, { fontSize: Math.round(11 * scale), lineHeight: Math.round(15 * scale) }],
      tabBarHideOnKeyboard: true,
    }}>
      <Tabs.Screen name="index" options={{ title: 'Guias', tabBarIcon: icon('book-open') }} />
      <Tabs.Screen name="chat" options={{ title: 'Assistente', tabBarIcon: icon('message-circle') }} />
      <Tabs.Screen name="home" options={{ title: 'Minha casa', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: icon('user') }}
        listeners={{ tabPress: (event) => { event.preventDefault(); setProfileOpen(true); } }} />
    </Tabs>
      <ProfileMenu open={profileOpen} close={() => setProfileOpen(false)} />
    </>
  );
}

const s = StyleSheet.create({
  bar: { backgroundColor: colors.card, borderTopColor: colors.border },
  item: { paddingTop: 3 },
  label: { fontFamily: font.bold },
  icon: { width: 54, height: 30, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: colors.primaryLight },
});
