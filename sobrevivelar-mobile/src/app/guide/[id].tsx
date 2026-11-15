import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text } from 'react-native';
import { Markdown } from '@/components/Markdown';
import { RiskBadge } from '@/components/RiskBadge';
import { api, Guide } from '@/lib/api';
import { colors } from '@/theme';

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.guide(String(id)).then(setGuide).catch((e) => setError(e instanceof Error ? e.message : 'Erro inesperado.'));
  }, [id]);

  if (error) return <Text style={s.error}>{error}</Text>;
  if (!guide) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;
  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 16 }}>
      <RiskBadge risk={guide.risk_level} />
      <Text style={s.title}>{guide.title}</Text>
      {guide.risk_level === 'high' && (
        <Text style={s.alert}>Este guia envolve risco. Em caso de dúvida, chame um profissional habilitado.</Text>
      )}
      <Markdown text={guide.body} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 8 },
  alert: { backgroundColor: colors.dangerBg, color: colors.dangerText, padding: 10, borderRadius: 8, marginBottom: 8 },
  error: { color: colors.dangerText, padding: 20 },
});
