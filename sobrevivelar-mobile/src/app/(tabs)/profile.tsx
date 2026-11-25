import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeading } from '@/components/Brand';
import { PrototypePremium } from '@/components/PrototypePremium';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { colors, font, page } from '@/theme';

export default function Profile() {
  const { session } = useAuth();
  const router = useRouter();
  const stored = session?.user.user_metadata?.display_name;
  const displayName = typeof stored === 'string' ? stored : '';
  const [name, setName] = useState(displayName);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  useEffect(() => { setName(displayName); }, [displayName]);

  async function save() {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const { error } = await supabase.auth.updateUser({ data: { display_name: name.trim() } });
      if (error) throw error;
      setFeedback({ text: 'Perfil atualizado.', error: false });
    } catch {
      setFeedback({ text: 'Não foi possível salvar o perfil. Tente novamente.', error: true });
    } finally {
      setBusy(false);
    }
  }

  const unchanged = name.trim() === displayName;
  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.content} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled">
        <PageHeading title="Editar perfil" detail="Escolha como seu nome aparece no app." />
        <PrototypePremium />
        <Text style={s.label}>E-mail da conta</Text>
        <Text style={s.email}>{session?.user.email}</Text>
        <Text style={s.label}>Nome de exibição</Text>
        <TextInput accessibilityLabel="Nome de exibição" value={name} onChangeText={setName} maxLength={60}
          autoCapitalize="words" autoComplete="name" style={s.input} />
        <Pressable accessibilityRole="button" disabled={busy || unchanged} onPress={save} style={[s.save, (busy || unchanged) && s.disabled]}>
          <Text style={s.saveText}>{busy ? 'Salvando…' : 'Salvar nome'}</Text>
        </Pressable>
        {feedback && <Text accessibilityLiveRegion="polite" style={[s.status, feedback.error && s.error]}>{feedback.text}</Text>}
        <Pressable accessibilityRole="button" onPress={() => router.push('/accessibility')} style={s.settings}>
          <Feather aria-hidden name="volume-2" size={18} color={colors.primary} />
          <Text style={s.status}>Acessibilidade e narrador</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { ...page, padding: 20 },
  label: { color: colors.text, fontFamily: font.bold, fontSize: 14, marginBottom: 7 },
  email: { color: colors.muted, fontFamily: font.regular, marginBottom: 18 },
  input: { backgroundColor: colors.card, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 12, minHeight: 48, fontFamily: font.regular },
  save: { backgroundColor: colors.primary, minHeight: 46, justifyContent: 'center', alignItems: 'center', borderRadius: 11, marginVertical: 12 },
  disabled: { opacity: 0.55 },
  saveText: { color: colors.card, fontFamily: font.bold, fontSize: 14 },
  status: { fontFamily: font.bold, color: colors.primary, fontSize: 14 },
  error: { color: colors.dangerText },
  settings: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, marginTop: 8 },
});
