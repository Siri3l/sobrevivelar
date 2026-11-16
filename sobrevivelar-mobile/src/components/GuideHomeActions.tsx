import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { ApiError, homeApi, type Guide } from '@/lib/api';
import { colors, font } from '@/theme';

export function GuideHomeActions({ guide, missing }: { guide: Guide; missing: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function add() {
    if (busy || !missing.length) return;
    setBusy(true);
    setMessage('');
    try {
      const titles = [...new Set(missing.filter((item) => item.length <= 120))];
      let added = 0;
      for (let start = 0; start < titles.length; start += 30) {
        added += (await homeApi.addMaterials(titles.slice(start, start + 30))).added;
      }
      setMessage(added === 0 ? 'Nenhum material novo foi acrescentado.' : added === 1
        ? '1 material adicionado à lista.' : added + ' materiais adicionados à lista.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) router.navigate('/home');
      else setMessage(error instanceof Error ? error.message : 'Não foi possível adicionar os materiais.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={s.panel}>
      <Text accessibilityRole="header" style={s.title}>Organize esta tarefa</Text>
      {missing.length > 0 && (
        <Pressable accessibilityRole="button" disabled={busy} style={[s.action, busy && s.disabled]} onPress={add}>
          <Feather aria-hidden name="shopping-cart" size={17} color={colors.primary} />
          <Text style={s.label}>{busy ? 'Adicionando…' : 'Enviar materiais faltantes para compras'}</Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" style={s.action} onPress={() => router.navigate({
        pathname: '/house/[tool]', params: { tool: 'task', draft: String(Date.now()), guideId: guide.id, guideTitle: guide.title },
      })}>
        <Feather aria-hidden name="calendar" size={17} color={colors.primary} />
        <Text style={s.label}>Agendar tarefa ou lembrete</Text>
      </Pressable>
      {!!message && <Text accessibilityLiveRegion="polite" style={s.note}>{message}</Text>}
      <Text style={s.note}>Ferramentas do plano Premium.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { marginTop: 23, padding: 14, gap: 8, borderRadius: 14, backgroundColor: colors.primaryLight },
  title: { color: colors.text, fontFamily: font.heavy, fontSize: 18 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, padding: 10, borderRadius: 9, backgroundColor: colors.card },
  label: { flexShrink: 1, color: colors.primary, fontFamily: font.bold, fontSize: 13 },
  note: { color: colors.muted, fontFamily: font.regular, fontSize: 13 },
  disabled: { opacity: 0.55 },
});
