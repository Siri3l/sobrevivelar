import Feather from '@expo/vector-icons/Feather';
import { useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { PrototypePremium } from '@/components/PrototypePremium';
import { colors, font } from '@/theme';

const links: { title: string; icon: React.ComponentProps<typeof Feather>['name']; href: Href }[] = [
  { title: 'Guias e busca', icon: 'book-open', href: '/' },
  { title: 'Assistente', icon: 'message-circle', href: '/chat' },
  { title: 'Conversas', icon: 'clock', href: '/history' },
  { title: 'Minha casa', icon: 'home', href: '/home' },
  { title: 'Acessibilidade e narrador', icon: 'volume-2', href: '/accessibility' },
  { title: 'Editar perfil', icon: 'settings', href: '/profile' },
];

const benefits = [
  'Monte listas de compras a partir dos guias.',
  'Acompanhe o estoque e os prazos de validade.',
  'Planeje a limpeza e a manutenção com tarefas recorrentes e lembretes.',
  'Registre gastos e veja as contas a pagar.',
];

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function ProfileMenu({ open, close }: { open: boolean; close: () => void }) {
  const router = useRouter();
  const { session } = useAuth();
  const offset = useRef(new Animated.Value(400)).current;
  const [filter, setFilter] = useState('');
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const accountName = session?.user.user_metadata?.display_name;
  const query = normalize(filter.trim());
  const matches = links.filter((item) => normalize(item.title).includes(query));
  const showPremium = !query || normalize('Premium ' + benefits.join(' ')).includes(query);
  useEffect(() => {
    if (!open) {
      setFilter('');
      setPremiumOpen(false);
      setError('');
      return;
    }
    offset.setValue(400);
    const animation = Animated.timing(offset, { toValue: 0, duration: 210, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [open, offset]);

  function go(href: Href) {
    close();
    router.navigate(href);
  }

  async function signOut() {
    if (signingOut) return;
    setError('');
    setSigningOut(true);
    try {
      const { error: failure } = await supabase.auth.signOut();
      if (failure) throw failure;
      close();
    } catch {
      setError('Não foi possível sair. Tente novamente.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <View style={s.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar menu lateral" style={StyleSheet.absoluteFill} onPress={close} />
        <Animated.View style={[s.drawer, { transform: [{ translateX: offset }] }]}>
          <SafeAreaView accessibilityViewIsModal style={s.safe} edges={['top', 'bottom', 'right']}>
            <View style={s.head}>
              <Text accessibilityRole="header" style={s.title}>Perfil</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar perfil" onPress={close} style={s.close}>
                <Feather aria-hidden name="x" size={22} color={colors.primary} />
              </Pressable>
            </View>
            <ScrollView style={s.scroll} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled">
              <Text style={s.name}>{typeof accountName === 'string' && accountName.trim() ? accountName : 'Minha conta'}</Text>
              <Text style={s.detail}>{session?.user.email}</Text>
              {open && <PrototypePremium />}
              <View style={s.search}>
                <Feather aria-hidden name="search" size={18} color={colors.primary} />
                <TextInput accessibilityLabel="Buscar no menu" placeholder="Buscar no menu" placeholderTextColor={colors.muted}
                  value={filter} onChangeText={setFilter} style={s.input} />
              </View>
              {showPremium && (
                <View style={s.premium}>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: premiumOpen }}
                    onPress={() => setPremiumOpen((value) => !value)} style={s.premiumHead}>
                    <Feather aria-hidden name="star" size={19} color={colors.primary} />
                    <Text style={s.label}>O que o Premium oferece</Text>
                    <Feather aria-hidden name={premiumOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.primary} />
                  </Pressable>
                  {premiumOpen ? (
                    <View style={s.benefits}>
                      {benefits.map((benefit) => <Text key={benefit} style={s.detail}>• {benefit}</Text>)}
                      <Pressable accessibilityRole="button" onPress={() => go('/home')} style={s.premiumLink}>
                        <Text style={s.premiumLinkText}>Abrir ferramentas da Minha casa</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <Text style={s.teaser}>Compras, validade, agenda, lembretes e gastos.</Text>
                  )}
                </View>
              )}
              {matches.map((item) => (
                <Pressable key={item.title} accessibilityRole="button" onPress={() => go(item.href)} style={s.link}>
                  <Feather aria-hidden name={item.icon} size={20} color={colors.primary} />
                  <Text style={s.label}>{item.title}</Text>
                  <Feather aria-hidden name="chevron-right" size={16} color={colors.muted} />
                </Pressable>
              ))}
              {!matches.length && !showPremium && (
                <Text style={s.detail}>Nenhuma opção encontrada.</Text>
              )}
              {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
              <Pressable accessibilityRole="button" onPress={signOut} disabled={signingOut} style={s.link}>
                <Feather aria-hidden name="log-out" size={20} color={colors.primary} />
                <Text style={s.label}>{signingOut ? 'Saindo…' : 'Sair da conta'}</Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(22,22,23,0.55)', alignItems: 'flex-end' },
  drawer: { width: '86%', maxWidth: 390, flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 },
  scroll: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, fontSize: 26, fontFamily: font.heavy, color: colors.text },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontFamily: font.bold, fontSize: 17, marginTop: 9 },
  detail: { color: colors.muted, fontFamily: font.regular, fontSize: 13 },
  search: { marginVertical: 14, paddingLeft: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.card, flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, padding: 11, minHeight: 44, color: colors.text, fontFamily: font.regular, fontSize: 14 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, padding: 9, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { flex: 1, color: colors.text, fontFamily: font.bold, fontSize: 14 },
  error: { color: colors.dangerText, fontFamily: font.semibold },
  premium: { borderRadius: 11, backgroundColor: colors.primaryLight, paddingHorizontal: 10, marginBottom: 8 },
  premiumHead: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingVertical: 7 },
  teaser: { color: colors.muted, fontFamily: font.regular, fontSize: 12, marginBottom: 9 },
  benefits: { gap: 7, marginBottom: 8 },
  premiumLink: { justifyContent: 'center', minHeight: 44 },
  premiumLinkText: { color: colors.primary, fontFamily: font.bold, fontSize: 13 },
});
