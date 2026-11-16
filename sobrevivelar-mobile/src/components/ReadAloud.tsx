import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { useNarrator } from '@/lib/narrator';
import { colors, font } from '@/theme';

export function ReadAloud({ id, text, auto = false }: { id: string; text: string; auto?: boolean }) {
  const { enabled, error, read, speaking, stop } = useNarrator();
  const active = speaking === id;

  useFocusEffect(useCallback(() => {
    if (auto && enabled) read(id, text);
    return () => stop(id);
  }, [auto, enabled, id, read, stop, text]));

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => active ? stop(id) : read(id, text)} style={s.button}>
        <Feather aria-hidden name={active ? 'square' : 'volume-2'} size={17} color={colors.primary} />
        <Text style={s.label}>{active ? 'Parar leitura' : 'Ouvir leitura'}</Text>
      </Pressable>
      {!!error && auto && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    </>
  );
}

const s = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.primaryLight },
  label: { color: colors.primary, fontFamily: font.bold, fontSize: 13 },
  error: { color: colors.dangerText, fontFamily: font.semibold, fontSize: 13 },
});
