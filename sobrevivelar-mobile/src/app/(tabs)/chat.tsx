import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark, IconStamp } from '@/components/Brand';
import { ReadAloud } from '@/components/ReadAloud';
import { RiskBadge } from '@/components/RiskBadge';
import { api, Citation, Rating, Risk } from '@/lib/api';
import { useNarrator } from '@/lib/narrator';
import { colors, font, page } from '@/theme';

interface Msg { id: string; role: 'user' | 'assistant'; text: string; citations?: Citation[]; risk?: Risk | null; needsPro?: boolean; error?: boolean; messageId?: string; feedback?: Rating | null }

const FEEDBACK: { key: Rating; label: string }[] = [
  { key: 'useful', label: 'Útil' },
  { key: 'not_useful', label: 'Não útil' },
  { key: 'unsafe', label: 'Insegura' },
];

export default function Chat() {
  const router = useRouter();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const [sid, setSid] = useState<string | undefined>();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList<Msg>>(null);
  const focus = useRef(false);
  const generation = useRef(0);
  const { enabled: narrationEnabled, read } = useNarrator();

  useFocusEffect(useCallback(() => {
    focus.current = true;
    return () => { focus.current = false; };
  }, []));

  const load = useCallback(async (id: string) => {
    const request = ++generation.current;
    setBusy(true);
    setSid(undefined);
    setMsgs([]);
    try {
      const rows = await api.session(id);
      if (request !== generation.current) return;
      setSid(id);
      setMsgs(rows.map((r) => ({ id: r.id, role: r.role, text: r.content, citations: r.citations, risk: r.risk_level, messageId: r.role === 'assistant' ? r.id : undefined, feedback: r.feedback })));
    } catch (e) {
      if (request === generation.current) {
        setMsgs([{ id: 'err', role: 'assistant', text: e instanceof Error ? e.message : 'Erro inesperado.', error: true }]);
      }
    } finally {
      if (request === generation.current) setBusy(false);
    }
  }, []);

  useEffect(() => { if (sessionParam && sessionParam !== sid) load(String(sessionParam)); }, [sessionParam]); // eslint-disable-line react-hooks/exhaustive-deps

  function newChat() {
    generation.current++;
    setSid(undefined);
    setMsgs([]);
    setText('');
    router.setParams({ session: undefined });
  }

  async function rate(m: Msg, rating: Rating) {
    if (!m.messageId) return;
    const set = (value: Rating | null | undefined) =>
      setMsgs((l) => l.map((x) => (x.id === m.id ? { ...x, feedback: value } : x)));
    const previous = m.feedback;
    set(rating);
    try { await api.feedback(m.messageId, rating); } catch { set(previous); }
  }

  async function send() {
    const message = text.trim();
    if (!message || busy) return;
    const request = generation.current;
    setText(''); setBusy(true);
    setMsgs((m) => [...m, { id: `u${Date.now()}`, role: 'user', text: message }]);
    try {
      const r = await api.chat(message, sid);
      if (request !== generation.current) return;
      setSid(r.session_id);
      setMsgs((m) => [...m, { id: `a${Date.now()}`, role: 'assistant', text: r.answer, citations: r.citations, risk: r.risk_level, needsPro: r.needs_professional, messageId: r.message_id }]);
      if (focus.current && narrationEnabled) {
        read(`chat:${r.message_id}`, speechFor(r.answer, r.citations, r.needs_professional));
      }
    } catch (e) {
      if (request === generation.current) {
        setMsgs((m) => [...m, { id: `e${Date.now()}`, role: 'assistant', text: e instanceof Error ? e.message : 'Erro inesperado.', error: true }]);
      }
    } finally {
      if (request === generation.current) setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={s.layout} behavior={Platform.select({ ios: 'padding', android: 'height' })}>
        <View style={s.header}>
          <BrandMark />
          <Text accessibilityRole="header" style={s.heading}>Assistente</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Nova conversa" onPress={newChat} disabled={busy}
            style={[s.newBtn, busy && s.disabled]}>
            <Feather aria-hidden name="plus" size={21} color={colors.primary} />
          </Pressable>
        </View>
        <View style={s.historyBar}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/history')} style={s.historyButton}>
            <Feather aria-hidden name="clock" size={17} color={colors.primary} />
            <Text style={s.historyLabel}>Conversas</Text>
          </Pressable>
        </View>
        <FlatList
          ref={list} data={msgs} keyExtractor={(m) => m.id} contentContainerStyle={s.messages} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={s.empty}>
              <IconStamp name="message-circle" />
              <Text style={s.emptyTitle}>Como posso ajudar com a sua casa?</Text>
              <Text style={s.emptyDetail}>Descreva o que aconteceu. A resposta traz orientações e indica os guias consultados.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const mine = item.role === 'user';
            const guides = [...new Map((item.citations ?? []).map((c) => [c.guide_id, c])).values()];
            return (
              <View style={[s.bubble, mine ? s.mine : s.theirs, item.error && s.err]}>
                {!mine && item.risk && item.risk !== 'low' && <RiskBadge risk={item.risk} />}
                <Text style={[s.msg, mine && s.inverse]}>{item.text}</Text>
                {item.needsPro && <Text style={s.pro}>Recomendado: consultar um profissional.</Text>}
                {!mine && !item.error && !!item.messageId && (
                  <ReadAloud id={`chat:${item.messageId}`} text={speechFor(item.text, guides, item.needsPro)} />
                )}
                {guides.length > 0 && (
                  <View style={s.sources}>
                    <Text style={s.srcLabel}>Fontes consultadas</Text>
                    {guides.map((c) => (
                      <Pressable key={c.guide_id} accessibilityRole="link" style={s.src}
                        onPress={() => router.push({ pathname: '/guide/[id]', params: { id: c.guide_id } })}>
                        <Feather aria-hidden name="book-open" size={15} color={colors.primary} />
                        <Text style={s.srcText}>{c.title}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
                {!mine && !item.error && !!item.messageId && (
                  <View style={s.fb}>
                    {FEEDBACK.map((f) => (
                      <Pressable key={f.key} accessibilityRole="button" accessibilityState={{ selected: item.feedback === f.key }}
                        onPress={() => rate(item, f.key)} style={[s.fbBtn, item.feedback === f.key && s.fbOn]}>
                        <Text style={[s.fbText, item.feedback === f.key && s.inverse]}>{f.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          }}
          ListFooterComponent={busy ? <View>
            <ActivityIndicator accessibilityLabel="Preparando resposta" style={{ margin: 12 }} color={colors.primary} />
            <Text accessibilityLiveRegion="polite" style={s.disclaimer}>Consultando os guias e preparando a resposta…</Text>
          </View> : undefined}
        />
        <View style={s.composer}>
          <Text style={s.disclaimer}>O assistente pode errar. Confira as fontes antes de agir.</Text>
          <View style={s.bar}>
            <TextInput accessibilityLabel="Sua pergunta" style={s.input} placeholder="Digite sua pergunta" placeholderTextColor={colors.muted}
              value={text} onChangeText={setText} onFocus={() => list.current?.scrollToEnd({ animated: true })} multiline maxLength={1000} />
            <Pressable accessibilityRole="button" accessibilityLabel="Enviar pergunta"
              style={[s.send, (!text.trim() || busy) && s.disabled]} onPress={send} disabled={!text.trim() || busy}>
              <Feather aria-hidden name="send" color={colors.card} size={19} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function speechFor(text: string, citations: Citation[], professional?: boolean) {
  const titles = [...new Set(citations.map((citation) => citation.title))];
  return [
    text.replace(/\s*\[\d+\]/g, ''),
    professional && 'Recomendado: consultar um profissional.',
    titles.length && 'Fontes consultadas: ' + titles.join('; '),
  ].filter(Boolean).join(' ');
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  layout: { ...page, flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10 },
  heading: { flex: 1, color: colors.text, fontFamily: font.heavy, fontSize: 25, letterSpacing: -0.5 },
  historyBar: { paddingHorizontal: 20, alignItems: 'flex-start' },
  historyButton: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingHorizontal: 10, borderRadius: 10, backgroundColor: colors.primaryLight },
  historyLabel: { color: colors.primary, fontFamily: font.bold, fontSize: 13 },
  messages: { paddingHorizontal: 16, paddingVertical: 12 },
  empty: { borderRadius: 18, borderColor: colors.border, borderWidth: 1, backgroundColor: colors.card, padding: 18, gap: 10, marginTop: 12 },
  emptyTitle: { color: colors.text, fontFamily: font.heavy, fontSize: 22, lineHeight: 29 },
  emptyDetail: { color: colors.muted, fontFamily: font.regular, fontSize: 15, lineHeight: 23 },
  bubble: { borderRadius: 16, padding: 13, marginBottom: 10, gap: 8 },
  mine: { maxWidth: '88%', alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 5 },
  theirs: { maxWidth: '97%', alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 5 },
  err: { backgroundColor: colors.dangerBg, borderColor: colors.dangerBg },
  msg: { fontSize: 15, lineHeight: 23, color: colors.text, fontFamily: font.regular },
  inverse: { color: colors.card },
  pro: { color: colors.dangerText, fontFamily: font.bold, fontSize: 13 },
  sources: { gap: 6 },
  srcLabel: { color: colors.muted, fontSize: 12, fontFamily: font.bold },
  src: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', minHeight: 44, backgroundColor: colors.primaryLight, borderRadius: 10, padding: 9 },
  srcText: { flexShrink: 1, color: colors.primary, fontSize: 13, fontFamily: font.bold },
  fb: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  fbBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, minHeight: 44, justifyContent: 'center', paddingHorizontal: 9 },
  fbOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  fbText: { fontSize: 12, color: colors.muted, fontFamily: font.bold },
  composer: { paddingHorizontal: 16, paddingVertical: 9, backgroundColor: colors.bg, gap: 7 },
  disclaimer: { textAlign: 'center', color: colors.muted, fontFamily: font.regular, fontSize: 11 },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  newBtn: { width: 44, height: 44, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minHeight: 46, maxHeight: 110, color: colors.text, fontFamily: font.regular, backgroundColor: colors.card, borderRadius: 13, paddingHorizontal: 13, paddingVertical: 10, fontSize: 15, borderWidth: 1, borderColor: colors.border },
  send: { backgroundColor: colors.primary, borderRadius: 13, height: 46, width: 46, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.55 },
});
