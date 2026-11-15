import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { colors } from '@/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || password.length < 6) {
      Alert.alert('Dados incompletos', 'Informe e-mail e uma senha com pelo menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      if (creating) {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) Alert.alert('Confirme seu e-mail', 'Enviamos um link de confirmação. Depois de confirmar, entre com sua senha.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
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
      <KeyboardAvoidingView style={s.box} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={s.logo}>SobreviveLar</Text>
        <Text style={s.sub}>Guias práticos para o seu lar</Text>
        <TextInput style={s.input} placeholder="E-mail" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Senha" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={submit} />
        <Pressable style={[s.btn, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>{creating ? 'Criar conta' : 'Entrar'}</Text>}
        </Pressable>
        <Pressable onPress={() => setCreating(!creating)}>
          <Text style={s.link}>{creating ? 'Já tenho conta' : 'Criar uma conta'}</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.primary },
  box: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 34, fontWeight: '800', color: '#fff', textAlign: 'center' },
  sub: { color: '#C8E6C9', textAlign: 'center', marginBottom: 28, marginTop: 4 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 12 },
  btn: { backgroundColor: '#fff', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  btnText: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  link: { color: '#fff', textAlign: 'center', marginTop: 18, textDecorationLine: 'underline' },
});
