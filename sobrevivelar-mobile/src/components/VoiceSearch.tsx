import Feather from '@expo/vector-icons/Feather';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { File } from 'expo-file-system';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { api } from '@/lib/api';
import { useNarrator } from '@/lib/narrator';
import { colors, font } from '@/theme';

type Phase = 'idle' | 'preparing' | 'recording' | 'transcribing';
const maxDuration = 45_000;
const silenceDuration = 1_550;
const startTimeout = 8_000;
const recordingOptions = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };

function releaseAudio(uri: string | null) {
  if (!uri) return;
  try {
    if (Platform.OS === 'web') URL.revokeObjectURL(uri);
    else new File(uri).delete();
  } catch { /* The temporary recording may already have been removed. */ }
}

export function VoiceSearch({ onTranscript }: { onTranscript: (value: string) => void }) {
  const recorder = useAudioRecorder(recordingOptions);
  const { stop } = useNarrator();
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const state = useRef<Phase>('idle');
  const operation = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const change = (next: Phase) => { state.current = next; setPhase(next); };

  const cancel = useCallback(() => {
    operation.current++;
    if (timer.current) clearInterval(timer.current);
    if (state.current === 'recording') {
      void recorder.stop().then(() => releaseAudio(recorder.uri)).catch(() => {});
      void setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    }
    state.current = 'idle';
    setPhase('idle');
  }, [recorder]);

  useFocusEffect(useCallback(() => {
    const subscription = AppState.addEventListener('change', (next) => { if (next === 'background') cancel(); });
    return () => { subscription.remove(); cancel(); };
  }, [cancel]));

  async function finish(id: number) {
    if (id !== operation.current || state.current !== 'recording') return;
    if (timer.current) clearInterval(timer.current);
    change('transcribing');
    let uri: string | null = null;
    try {
      await recorder.stop();
      uri = recorder.uri ?? recorder.getStatus().url;
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      if (id !== operation.current) return;
      if (!uri) throw new Error('Nenhuma gravação disponível.');
      const result = await api.transcribe(uri);
      if (id !== operation.current) return;
      if (result.text.trim().length < 2) throw new Error('Não consegui entender a gravação. Tente novamente.');
      onTranscript(result.text);
      setMessage('Busca enviada. Você também pode editar o texto.');
    } catch (error) {
      if (id === operation.current) setMessage(error instanceof Error ? error.message : 'Não foi possível transcrever.');
    } finally {
      releaseAudio(uri);
      if (id === operation.current) change('idle');
    }
  }

  async function start() {
    if (state.current !== 'idle') return;
    const id = ++operation.current;
    change('preparing');
    setMessage('');
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (id !== operation.current) return;
      if (!permission.granted) throw new Error('Permita o microfone nas configurações do aparelho ou use o teclado.');
      stop();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      if (id !== operation.current) {
        await recorder.stop().catch(() => {});
        releaseAudio(recorder.uri);
        await setAudioModeAsync({ allowsRecording: false });
        return;
      }
      recorder.record();
      change('recording');
      const started = Date.now();
      let lastVoice = started;
      let heardVoice = false;
      let levelsAvailable = false;
      let voicedSamples = 0;
      timer.current = setInterval(() => {
        const now = Date.now();
        const { metering } = recorder.getStatus();
        if (typeof metering === 'number' && Number.isFinite(metering)) {
          levelsAvailable = true;
          voicedSamples = metering >= -43 ? voicedSamples + 1 : 0;
          if (metering >= -30 || voicedSamples >= 2) { heardVoice = true; lastVoice = now; }
        }
        if ((heardVoice && now - lastVoice >= silenceDuration) || now - started >= maxDuration) {
          void finish(id);
        } else if (levelsAvailable && !heardVoice && now - started >= startTimeout) {
          cancel();
          setMessage('Não detectei fala. Aproxime-se do microfone e tente novamente.');
        }
      }, 150);
    } catch (error) {
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      if (id !== operation.current) return;
      setMessage(error instanceof Error ? error.message : 'Não foi possível iniciar o microfone.');
      change('idle');
    }
  }

  return (
    <View style={s.block}>
      <Pressable accessibilityRole="button" accessibilityState={{ busy: phase === 'preparing' || phase === 'transcribing' }}
        disabled={phase === 'preparing' || phase === 'transcribing'} style={[s.button, phase === 'recording' && s.recording]}
        onPress={() => phase === 'recording' ? finish(operation.current) : start()}>
        <Feather aria-hidden name={phase === 'recording' ? 'square' : 'mic'} color={phase === 'recording' ? colors.card : colors.primary} size={18} />
        <Text style={[s.label, phase === 'recording' && s.inverse]}>
          {phase === 'recording' ? 'Parar e transcrever' : phase === 'transcribing' ? 'Transcrevendo…' : phase === 'preparing' ? 'Abrindo microfone…' : 'Buscar por voz'}
        </Text>
      </Pressable>
      {phase === 'recording' && (
        <Pressable accessibilityRole="button" onPress={() => { cancel(); setMessage('Gravação descartada.'); }} style={s.cancel}>
          <Text style={s.label}>Descartar</Text>
        </Pressable>
      )}
      <Text accessibilityLiveRegion="polite" style={s.note}>
        {message || (phase === 'recording' ? 'Estou ouvindo. Faça uma pausa para enviar a busca.' : 'A gravação termina após uma pausa e é enviada ao Gemini para transcrição.')}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  block: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginTop: 8 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingHorizontal: 10, borderRadius: 10, backgroundColor: colors.primaryLight },
  cancel: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  label: { color: colors.primary, fontFamily: font.bold, fontSize: 13 },
  recording: { backgroundColor: colors.primary },
  inverse: { color: colors.card },
  note: { width: '100%', color: colors.muted, fontFamily: font.regular, fontSize: 12, lineHeight: 18 },
});
