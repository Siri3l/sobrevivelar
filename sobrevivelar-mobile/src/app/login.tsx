import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandLogo } from '@/components/Brand';
import { supabase } from '@/lib/supabase';
import { colors, font, page } from '@/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit() {
    if (busy) return;
    if (!email.trim() || password.length < 6) {
      Alert.alert('Dados incompletos', 'Informe e-mail e uma senha com pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      if (creating) {
        const { data, error } = await supabase.auth.signUp(credentials);
        if (error) throw error;
        if (!data.session) Alert.alert('Confirme seu e-mail', 'Enviamos um link de confirmação. Depois de confirmar, entre com sua senha.');
      } else {
        const { error } = await supabase.auth.signInWithPassword(credentials);
        if (error) throw error;
      }
    } catch {
      Alert.alert(creating ? 'Não foi possível criar a conta' : 'Não foi possível entrar', creating ? 'Verifique os dados ou tente outro e-mail.' : 'Verifique e-mail e senha.');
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
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => setCreating((value) => !value)} style={s.secondary}>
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
});
