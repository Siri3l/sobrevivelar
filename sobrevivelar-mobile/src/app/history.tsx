import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconStamp } from '@/components/Brand';
import { api, SessionItem } from '@/lib/api';
import { colors, font, page } from '@/theme';

export default function History() {
  const router = useRouter();
  const [items, setItems] = useState<SessionItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.sessions()
      .then((r) => { setItems(r); setError(''); })
      .catch((e) => setError(e instanceof Error ? e.message : 'Erro inesperado.'))
      .finally(() => setLoading(false));
  }, []);
  useFocusEffect(load);

  function remove(item: SessionItem) {
    Alert.alert('Excluir conversa', 'A conversa será apagada definitivamente.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        try { await api.deleteSession(item.id); setItems((l) => l.filter((x) => x.id !== item.id)); }
        catch (e) { Alert.alert('Erro', e instanceof Error ? e.message : 'Erro inesperado.'); }
      } },
    ]);
  }

  return (
    <SafeAreaView style={s.screen} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={items} keyExtractor={(i) => i.id}
        contentContainerStyle={s.content}
        ListHeaderComponent={
          <>
            <Text style={s.intro}>Encontre suas perguntas e volte às orientações que recebeu.</Text>
            {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          </>
        }
        ListEmptyComponent={loading ? <ActivityIndicator color={colors.primary} style={s.loading} /> : !error ? (
          <View style={s.empty}>
            <IconStamp name="message-circle" />
            <Text style={s.title}>Nenhuma conversa ainda</Text>
            <Pressable accessibilityRole="button" onPress={() => router.navigate('/chat')}>
              <Text style={s.start}>Perguntar ao assistente</Text>
            </Pressable>
          </View>
        ) : undefined}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Pressable accessibilityRole="button" style={s.open}
              onPress={() => router.navigate({ pathname: '/chat', params: { session: item.id } })} onLongPress={() => remove(item)}>
              <IconStamp name="message-square" />
              <View style={s.metadata}>
                <Text style={s.title} numberOfLines={2}>{item.title ?? 'Conversa'}</Text>
                <Text style={s.date}>{new Date(item.created_at).toLocaleString('pt-BR')}</Text>
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Excluir conversa" onPress={() => remove(item)} style={s.trash}>
              <Feather aria-hidden name="trash-2" color={colors.muted} size={18} />
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { ...page, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 16 },
  intro: { color: colors.muted, fontFamily: font.regular, fontSize: 15, lineHeight: 23, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.card, borderRadius: 15, paddingRight: 5, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  metadata: { flex: 1 },
  title: { fontSize: 16, fontFamily: font.bold, color: colors.text },
  date: { color: colors.muted, fontSize: 12, fontFamily: font.regular, marginTop: 4 },
  trash: { alignItems: 'center', justifyContent: 'center', width: 44, minHeight: 44 },
  loading: { marginVertical: 18 },
  empty: { alignItems: 'flex-start', gap: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: 15, padding: 17 },
  start: { color: colors.primary, fontFamily: font.bold, paddingVertical: 10 },
  error: { color: colors.dangerText, fontFamily: font.bold, marginBottom: 12 },
});
