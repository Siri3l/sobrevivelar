import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { RiskBadge } from '@/components/RiskBadge';
import { api, Citation, Rating, Risk } from '@/lib/api';
import { colors } from '@/theme';

interface Msg { id: string; role: 'user' | 'assistant'; text: string; citations?: Citation[]; risk?: Risk | null; needsPro?: boolean; error?: boolean; messageId?: string; feedback?: Rating | null }

const FEEDBACK: { key: Rating; label: string }[] = [
  { key: 'useful', label: '👍 Útil' },
  { key: 'not_useful', label: '👎 Não útil' },
  { key: 'unsafe', label: '⚠️ Insegura' },
];

export default function Chat() {
  const router = useRouter();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const [sid, setSid] = useState<string | undefined>();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList<Msg>>(null);

  const load = useCallback(async (id: string) => {
    try {
      const rows = await api.session(id);
      setSid(id);
      setMsgs(rows.map((r) => ({ id: r.id, role: r.role, text: r.content, citations: r.citations, risk: r.risk_level, messageId: r.role === 'assistant' ? r.id : undefined, feedback: r.feedback })));
    } catch (e) {
      setMsgs([{ id: 'err', role: 'assistant', text: e instanceof Error ? e.message : 'Erro inesperado.', error: true }]);
    }
  }, []);

  useEffect(() => { if (sessionParam && sessionParam !== sid) load(String(sessionParam)); }, [sessionParam]); // eslint-disable-line react-hooks/exhaustive-deps

  function newChat() { setSid(undefined); setMsgs([]); router.setParams({ session: undefined } as never); }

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
    setText(''); setBusy(true);
    setMsgs((m) => [...m, { id: `u${Date.now()}`, role: 'user', text: message }]);
    try {
      const r = await api.chat(message, sid);
      setSid(r.session_id);
      setMsgs((m) => [...m, { id: `a${Date.now()}`, role: 'assistant', text: r.answer, citations: r.citations, risk: r.risk_level, needsPro: r.needs_professional, messageId: r.message_id }]);
    } catch (e) {
      setMsgs((m) => [...m, { id: `e${Date.now()}`, role: 'assistant', text: e instanceof Error ? e.message : 'Erro inesperado.', error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <FlatList
        ref={list} data={msgs} keyExtractor={(m) => m.id} contentContainerStyle={{ padding: 12 }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={<Text style={s.empty}>Pergunte sobre qualquer tarefa doméstica. Respondo com base nos guias do SobreviveLar e mostro as fontes.</Text>}
        renderItem={({ item }) => {
          const mine = item.role === 'user';
          const guides = [...new Map((item.citations ?? []).map((c) => [c.guide_id, c])).values()];
          return (
            <View style={[s.bubble, mine ? s.mine : s.theirs, item.error && s.err]}>
              {!mine && item.risk && item.risk !== 'low' && <RiskBadge risk={item.risk} />}
              <Text style={[s.msg, mine && { color: '#fff' }]}>{item.text}</Text>
              {item.needsPro && <Text style={s.pro}>Recomendado: consultar um profissional.</Text>}
              {guides.length > 0 && (
                <View style={s.sources}>
                  <Text style={s.srcLabel}>Fontes:</Text>
                  {guides.map((c) => (
                    <Pressable key={c.guide_id} style={s.src} onPress={() => router.push(`/guide/${c.guide_id}` as never)}>
                      <Text style={s.srcText}>{c.title}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
              {!mine && !item.error && !!item.messageId && (
                <View style={s.fb}>
                  {FEEDBACK.map((f) => (
                    <Pressable key={f.key} onPress={() => rate(item, f.key)} style={[s.fbBtn, item.feedback === f.key && s.fbOn]}>
                      <Text style={[s.fbText, item.feedback === f.key && { color: '#fff' }]}>{f.label}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        }}
        ListFooterComponent={busy ? <ActivityIndicator style={{ margin: 12 }} color={colors.primary} /> : undefined}
      />
      <Text style={s.disclaimer}>O assistente responde com base nos guias e pode errar.</Text>
      <View style={s.bar}>
        <Pressable onPress={newChat} style={s.newBtn}><Text style={{ fontSize: 18 }}>＋</Text></Pressable>
        <TextInput style={s.input} placeholder="Digite sua pergunta" value={text} onChangeText={setText} multiline maxLength={1000} />
        <Pressable style={[s.send, (!text.trim() || busy) && { opacity: 0.5 }]} onPress={send} disabled={!text.trim() || busy}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Enviar</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  empty: { color: colors.muted, textAlign: 'center', margin: 24, lineHeight: 22 },
  bubble: { maxWidth: '88%', borderRadius: 14, padding: 12, marginBottom: 10 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  err: { backgroundColor: colors.dangerBg, borderColor: colors.dangerBg },
  msg: { fontSize: 16, lineHeight: 23, color: colors.text },
  pro: { marginTop: 8, color: colors.dangerText, fontWeight: '600', fontSize: 13 },
  sources: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10 },
  srcLabel: { color: colors.muted, fontSize: 12 },
  src: { backgroundColor: colors.primaryLight, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  srcText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  fb: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  fbBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  fbOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  fbText: { fontSize: 12, color: colors.muted },
  disclaimer: { textAlign: 'center', color: colors.muted, fontSize: 11, paddingTop: 4 },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10 },
  newBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, maxHeight: 110, backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, borderWidth: 1, borderColor: colors.border },
  send: { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 16, height: 40, justifyContent: 'center' },
});
