import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { homeApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { colors, font } from '@/theme';

export function PrototypePremium({ onActivated }: { onActivated?: () => void | Promise<void> }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const currentUser = useRef(userId);
  currentUser.current = userId;
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setActive(false);
    setError('');
    if (userId) {
      homeApi.list().then((data) => { if (mounted) setActive(data.active); }).catch(() => {});
    }
    return () => { mounted = false; };
  }, [userId]);

  async function activate() {
    if (busy || !userId) return;
    setBusy(true);
    setError('');
    try {
      const result = await homeApi.activatePrototype();
      if (currentUser.current !== userId) return;
      setActive(result.active);
      await onActivated?.();
    } catch (cause) {
      if (currentUser.current === userId) {
        setError(cause instanceof Error ? cause.message : 'Não foi possível ativar. Tente novamente.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={s.card}>
      <Text accessibilityRole="header" style={s.title}>Premium para testar</Text>
      <Text style={s.detail}>Ative gratuitamente as ferramentas de compras, estoque, agenda e gastos deste protótipo.</Text>
      {active ? (
        <Text accessibilityLiveRegion="polite" style={s.status}>Premium ativo nesta conta.</Text>
      ) : (
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy || !userId, busy }}
          disabled={busy || !userId} onPress={activate} style={[s.button, (busy || !userId) && s.disabled]}>
          <Text style={s.buttonText}>{busy ? 'Ativando…' : 'Ativar Premium de teste'}</Text>
        </Pressable>
      )}
      {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.primaryLight, padding: 12, borderRadius: 11, gap: 9, marginBottom: 12 },
  title: { color: colors.text, fontFamily: font.bold, fontSize: 16 },
  detail: { color: colors.muted, fontFamily: font.regular, fontSize: 13 },
  status: { color: colors.primary, fontFamily: font.bold, fontSize: 14 },
  button: { backgroundColor: colors.primary, minHeight: 48, padding: 12, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: colors.card, fontFamily: font.bold, fontSize: 14 },
  disabled: { opacity: 0.55 },
  error: { color: colors.dangerText, fontFamily: font.semibold, fontSize: 13 },
});
