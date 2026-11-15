import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { RiskBadge } from '@/components/RiskBadge';
import { api, SearchResponse } from '@/lib/api';
import { colors } from '@/theme';

const SUGGESTIONS = ['pia não escoa', 'mofo na parede'];

export default function Search() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function run(text: string) {
    const query = text.trim();
    if (query.length < 2) return;
    setQ(query); setLoading(true); setError('');
    try { setData(await api.search(query)); }
    catch (e) { setData(null); setError(e instanceof Error ? e.message : 'Erro inesperado.'); }
    finally { setLoading(false); }
  }

  return (
    <View style={s.screen}>
      <TextInput style={s.input} placeholder="Descreva o problema (ex.: pia não escoa)" value={q}
        onChangeText={setQ} onSubmitEditing={() => run(q)} returnKeyType="search" />
      {loading && <ActivityIndicator style={{ marginTop: 24 }} color={colors.primary} />}
      {!!error && <Text style={s.error}>{error}</Text>}
      {!loading && !data && !error && (
        <View style={s.chips}>
          <Text style={s.hint}>Experimente:</Text>
          {SUGGESTIONS.map((t) => (
            <Pressable key={t} style={s.chip} onPress={() => run(t)}><Text style={s.chipText}>{t}</Text></Pressable>
          ))}
        </View>
      )}
      {!loading && data && (
        <FlatList
          data={data.results}
          keyExtractor={(r) => r.guide_id}
          ListHeaderComponent={data.low_confidence ? (
            <Text style={s.low}>Os resultados abaixo podem não ser muito relevantes. Tente descrever de outra forma ou pergunte ao assistente.</Text>
          ) : undefined}
          ListEmptyComponent={<Text style={s.hint}>Nenhum guia encontrado para essa busca.</Text>}
          renderItem={({ item }) => (
            <Pressable style={s.card} onPress={() => router.push(`/guide/${item.guide_id}` as never)}>
              <RiskBadge risk={item.risk_level} />
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.section}>{item.section}</Text>
              <Text style={s.snippet} numberOfLines={3}>{item.snippet}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  hint: { color: colors.muted, marginVertical: 8 },
  chip: { backgroundColor: colors.primaryLight, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { color: colors.primary, fontWeight: '600' },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  section: { color: colors.primary, fontSize: 12, marginTop: 2, marginBottom: 4 },
  snippet: { color: colors.muted, lineHeight: 20 },
  low: { backgroundColor: colors.warnBg, color: colors.warnText, padding: 10, borderRadius: 8, marginBottom: 10 },
  error: { color: colors.dangerText, marginTop: 16 },
});
