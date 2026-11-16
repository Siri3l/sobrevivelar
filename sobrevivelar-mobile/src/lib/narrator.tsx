import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { useReading } from './readingPreferences';

interface Narrator {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  speaking: string | null;
  error: string;
  read: (key: string, text: string) => void;
  stop: (key?: string) => void;
}

const storageKey = 'sobrevivelar:narrator';
const NarrationContext = createContext<Narrator | null>(null);

export function NarratorProvider({ children }: { children: ReactNode }) {
  const { rate } = useReading();
  const [enabled, setEnabled] = useState(false);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [error, setError] = useState('');
  const run = useRef(0);
  const currentKey = useRef<string | null>(null);
  const preferenceChanged = useRef(false);
  const saving = useRef(Promise.resolve());

  const stop = useCallback((key?: string) => {
    if (key && key !== currentKey.current) return;
    run.current++;
    currentKey.current = null;
    setSpeaking(null);
    void Speech.stop().catch(() => {});
  }, []);

  useEffect(() => {
    void AsyncStorage.getItem(storageKey)
      .then((value) => { if (!preferenceChanged.current) setEnabled(value === 'true'); })
      .catch(() => {});
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stop();
    });
    return () => { subscription.remove(); stop(); };
  }, [stop]);

  const change = useCallback((value: boolean) => {
    preferenceChanged.current = true;
    setEnabled(value);
    if (!value) stop();
    saving.current = saving.current.then(() => AsyncStorage.setItem(storageKey, String(value)))
      .catch(() => { setError('Não foi possível salvar a preferência de leitura.'); });
  }, [stop]);

  const read = useCallback((key: string, text: string) => {
    const words = text.trim().split(/\s+/);
    if (!words[0]) return;
    const limit = Math.min(1500, Speech.maxSpeechInputLength || 1500);
    const parts: string[] = [];
    let part = '';
    for (const word of words) {
      if (part && part.length + word.length + 1 > limit) { parts.push(part); part = ''; }
      if (word.length > limit) {
        for (let offset = 0; offset < word.length; offset += limit) parts.push(word.slice(offset, offset + limit));
      } else {
        part = part ? part + ' ' + word : word;
      }
    }
    if (part) parts.push(part);
    const active = ++run.current;
    currentKey.current = key;
    setSpeaking(key);
    setError('');
    const finish = (failure = false) => {
      if (active !== run.current) return;
      currentKey.current = null;
      setSpeaking(null);
      if (failure) setError('O aparelho não conseguiu narrar. Confira a saída de áudio e a voz em português.');
    };
    const next = (i: number) => {
      if (active !== run.current) return;
      if (!parts[i]) return finish();
      Speech.speak(parts[i], {
        language: 'pt-BR', rate, useApplicationAudioSession: false,
        onDone: () => next(i + 1), onStopped: () => finish(), onError: () => finish(true),
      });
    };
    void Speech.stop().then(() => next(0)).catch(() => finish(true));
  }, [rate]);

  return <NarrationContext.Provider value={{ enabled, setEnabled: change, speaking, error, read, stop }}>{children}</NarrationContext.Provider>;
}

export function useNarrator() {
  const value = useContext(NarrationContext);
  if (!value) throw new Error('NarratorProvider ausente');
  return value;
}
