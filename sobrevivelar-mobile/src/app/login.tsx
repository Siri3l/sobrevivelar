import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandLogo } from '@/components/Brand';
import { supabase } from '@/lib/supabase';
import { colors, font, page } from '@/theme';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState(false);

  async function submit() {
    if (busy) return;
    setNotice('');
    setFailed(false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 6) {
      setFailed(true);
      setNotice('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      if (creating) {
        const { data, error } = await supabase.auth.signUp(credentials);
        if (error) throw error;
        if (!data.session) setNotice('Enviamos um link para seu e-mail. Confirme o cadastro e depois entre com sua senha.');
      } else {
        const { error } = await supabase.auth.signInWithPassword(credentials);
        if (error) throw error;
      }
    } catch {
      setFailed(true);
      setNotice(creating ? 'Não foi possível criar a conta. Confira sua conexão e os dados informados.' : 'Não foi possível entrar. Confira seu e-mail, sua senha e a conexão com a internet.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
        <ScrollView contentContainerStyle={s.box} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled">
          <View style={s.hero}>
            <BrandLogo />
            <Text accessibilityRole="header" style={s.heroTitle}>Seu lar, um passo de cada vez.</Text>
            <Text style={s.heroDetail}>Aprenda a cuidar da casa e saiba quando pedir ajuda.</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push('/accessibility')} style={s.secondary}>
            <Text style={s.link}>Aumentar letras e ajustar leitura</Text>
          </Pressable>
          <View style={s.form}>
            <Text accessibilityRole="header" style={s.heading}>{creating ? 'Crie sua conta' : 'Entre na sua conta'}</Text>
            <Text style={s.label}>E-mail</Text>
            <TextInput accessibilityLabel="E-mail" style={s.field} placeholder="voce@exemplo.com" placeholderTextColor={colors.muted}
              autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <Text style={s.label}>Senha</Text>
            <View style={s.password}>
              <TextInput accessibilityLabel="Senha" style={s.passwordInput} placeholder={creating ? 'Pelo menos 6 caracteres' : 'Sua senha'}
                placeholderTextColor={colors.muted} autoCapitalize="none" autoComplete={creating ? 'new-password' : 'current-password'}
                secureTextEntry={!showPassword} value={password} onChangeText={setPassword} onSubmitEditing={submit} />
              <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onPress={() => setShowPassword((shown) => !shown)} style={s.eye}>
                <Feather aria-hidden name={showPassword ? 'eye-off' : 'eye'} size={19} color={colors.muted} />
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" style={[s.btn, busy && s.disabled]} onPress={submit} disabled={busy}>
              {busy ? <ActivityIndicator color={colors.card} /> : (
                <>
                  <Text style={s.btnText}>{creating ? 'Criar conta' : 'Entrar'}</Text>
                  <Feather aria-hidden name="arrow-right" size={19} color={colors.card} />
                </>
              )}
            </Pressable>
            {!!notice && <Text accessibilityRole={failed ? 'alert' : undefined} accessibilityLiveRegion="polite" style={[s.notice, failed && s.error]}>{notice}</Text>}
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => { setCreating((value) => !value); setNotice(''); }} style={s.secondary}>
              <Text style={s.link}>{creating ? 'Já tenho uma conta' : 'Criar uma conta'}</Text>
            </Pressable>
          </View>
        </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  box: { ...page, flexGrow: 1, justifyContent: 'center', padding: 20, gap: 20 },
  hero: { backgroundColor: colors.dark, borderRadius: 22, paddingHorizontal: 22, paddingVertical: 24 },
  heroTitle: { color: colors.card, fontFamily: font.heavy, fontSize: 30, lineHeight: 36, marginTop: 15, letterSpacing: -0.7 },
  heroDetail: { color: colors.neutral, fontFamily: font.regular, fontSize: 15, lineHeight: 22, marginTop: 7 },
  form: { paddingHorizontal: 2 },
  heading: { color: colors.text, fontFamily: font.heavy, fontSize: 22, marginBottom: 12 },
  label: { color: colors.text, fontFamily: font.bold, fontSize: 14, marginBottom: 6 },
  field: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 13, fontSize: 16, color: colors.text, fontFamily: font.regular, minHeight: 50, marginBottom: 12 },
  password: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingRight: 4, minHeight: 50 },
  passwordInput: { flex: 1, fontSize: 16, color: colors.text, fontFamily: font.regular, padding: 13 },
  eye: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  btn: { backgroundColor: colors.primary, borderRadius: 12, minHeight: 50, padding: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 16 },
  disabled: { opacity: 0.65 },
  btnText: { color: colors.card, fontFamily: font.heavy, fontSize: 15 },
  secondary: { alignItems: 'center', justifyContent: 'center', minHeight: 46, marginTop: 6 },
  link: { color: colors.primary, fontFamily: font.bold, fontSize: 14 },
  notice: { color: colors.primary, fontFamily: font.semibold, fontSize: 14, marginTop: 12 },
  error: { color: colors.dangerText },
});
