import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { guideSections, Markdown } from '@/components/Markdown';
import { GuideHomeActions } from '@/components/GuideHomeActions';
import { ReadAloud } from '@/components/ReadAloud';
import { RiskBadge } from '@/components/RiskBadge';
import { api, Guide } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { colors, font, page } from '@/theme';

let progressWrites: Promise<void> = Promise.resolve();

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setGuide(null);
    setError('');
    api.guide(String(id)).then((item) => { if (live) setGuide(item); })
      .catch((e) => { if (live) setError(e instanceof Error ? e.message : 'Erro inesperado.'); });
    return () => { live = false; };
  }, [id]);

  if (error) return <Text accessibilityRole="alert" style={s.error}>{error}</Text>;
  if (!guide) return <ActivityIndicator accessibilityLabel="Carregando guia" style={s.loading} color={colors.primary} />;
  const progressKey = `sobrevivelar:progresso:${session?.user.id ?? 'local'}:${guide.id}:${guide.version}`;
  return <GuideDetail key={progressKey} guide={guide} progressKey={progressKey} />;
}

function GuideDetail({ guide, progressKey }: { guide: Guide; progressKey: string }) {
  const sections = useMemo(() => guideSections(guide.body), [guide.body]);
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const current = useRef<ReadonlySet<string>>(done);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  useEffect(() => {
    let live = true;
    void progressWrites.then(() => AsyncStorage.getItem(progressKey)).then((raw) => {
      if (!live || !raw) return;
      const values: unknown = JSON.parse(raw);
      if (Array.isArray(values)) {
        current.current = new Set(values.filter((value): value is string => typeof value === 'string'));
        setDone(current.current);
      }
    }).catch(() => { if (live) setStorageError('Não foi possível carregar o progresso salvo.'); })
      .finally(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, [progressKey]);

  function toggle(key: string) {
    if (!ready) return;
    const next = new Set(current.current);
    if (!next.delete(key)) next.add(key);
    current.current = next;
    setDone(next);
    progressWrites = progressWrites.then(() => AsyncStorage.setItem(progressKey, JSON.stringify([...next])))
      .then(() => setStorageError('')).catch(() => setStorageError('Não foi possível salvar o progresso neste aparelho.'));
  }

  const highRisk = 'Este guia envolve risco. Em caso de dúvida, chame um profissional habilitado.';
  const speech = [guide.title, guide.summary, guide.risk_level === 'high' && highRisk,
    ...sections.flatMap((section) => [section.title, ...section.items.map((item) => item.text)])].filter(Boolean).join('. ');
  const steps = sections.filter((section) => section.kind === 'process').flatMap((section) => section.items);
  const finished = steps.filter((step) => done.has(step.key)).length;
  const missing = sections.filter((section) => section.kind === 'materials').flatMap((section) =>
    section.items.filter((item) => !done.has(item.key)).map((item) => item.text));
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <View style={s.heading}>
        <Text accessibilityRole="header" style={s.title}>{guide.title}</Text>
        {!!guide.summary && <Text style={s.summary}>{guide.summary}</Text>}
        <RiskBadge risk={guide.risk_level} />
        <ReadAloud id={`guide:${guide.id}`} text={speech} auto />
        {steps.length > 0 && (
          <View style={s.progress}>
            <Text accessibilityLiveRegion="polite" style={s.progressLabel}>{finished} de {steps.length} etapas concluídas</Text>
            <View accessibilityRole="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={finished} style={s.track}>
              <View style={[s.fill, { width: `${Math.round(finished * 100 / steps.length)}%` }]} />
            </View>
          </View>
        )}
        {!!storageError && <Text accessibilityRole="alert" style={s.error}>{storageError}</Text>}
      </View>
      {guide.risk_level === 'high' && (
        <Text style={s.alert}>{highRisk}</Text>
      )}
      <Markdown sections={sections} done={done} toggle={toggle} ready={ready} />
      <GuideHomeActions guide={guide} missing={ready ? missing : []} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { ...page, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  heading: { gap: 9, marginBottom: 22 },
  title: { fontSize: 30, lineHeight: 37, fontFamily: font.heavy, color: colors.text, letterSpacing: -0.6 },
  summary: { fontFamily: font.regular, color: colors.muted, fontSize: 15, lineHeight: 23, marginBottom: 3 },
  alert: { backgroundColor: colors.dangerBg, color: colors.dangerText, padding: 14, borderRadius: 12, marginBottom: 16, fontFamily: font.bold, lineHeight: 21 },
  error: { color: colors.dangerText, padding: 20, fontFamily: font.bold },
  loading: { marginTop: 40 },
  progress: { gap: 7, marginTop: 6 },
  progressLabel: { color: colors.primary, fontFamily: font.bold, fontSize: 13 },
  track: { height: 9, backgroundColor: colors.primaryLight, borderRadius: 9, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 9 },
});
