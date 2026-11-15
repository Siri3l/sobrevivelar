import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { api, SessionItem } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { colors } from '@/theme';

export default function History() {
  const router = useRouter();
  const [items, setItems] = useState<SessionItem[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.sessions().then((r) => { setItems(r); setError(''); }).catch((e) => setError(e instanceof Error ? e.message : 'Erro inesperado.'));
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
    <View style={s.screen}>
      {!!error && <Text style={s.error}>{error}</Text>}
      <FlatList
        data={items} keyExtractor={(i) => i.id}
        ListEmptyComponent={!error ? <Text style={s.empty}>Nenhuma conversa ainda.</Text> : undefined}
        renderItem={({ item }) => (
          <Pressable style={s.row} onPress={() => router.navigate({ pathname: '/chat', params: { session: item.id } } as never)} onLongPress={() => remove(item)}>
            <View style={{ flex: 1 }}>
              <Text style={s.title} numberOfLines={1}>{item.title ?? 'Conversa'}</Text>
              <Text style={s.date}>{new Date(item.created_at).toLocaleString('pt-BR')}</Text>
            </View>
            <Pressable onPress={() => remove(item)} hitSlop={10}><Text style={{ fontSize: 18 }}>🗑️</Text></Pressable>
          </Pressable>
        )}
      />
      <Text style={s.tip}>Toque para abrir. Use a lixeira para excluir.</Text>
      <Pressable style={s.out} onPress={() => supabase.auth.signOut()}><Text style={s.outText}>Sair da conta</Text></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  date: { color: colors.muted, fontSize: 12, marginTop: 2 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 40 },
  error: { color: colors.dangerText, marginBottom: 12 },
  tip: { color: colors.muted, fontSize: 12, textAlign: 'center', marginVertical: 8 },
  out: { borderWidth: 1, borderColor: colors.primary, borderRadius: 10, padding: 12, alignItems: 'center' },
  outText: { color: colors.primary, fontWeight: '700' },
});
