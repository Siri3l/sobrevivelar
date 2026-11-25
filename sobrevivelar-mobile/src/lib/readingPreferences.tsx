import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const storageKey = 'sobrevivelar:reading-preferences';
export const defaultReading = { scale: 1, spaced: false, rate: 0.92 };
type Preferences = typeof defaultReading;

const Context = createContext({
  ...defaultReading,
  update: (_changes: Partial<Preferences>) => {},
  error: '',
});

export function ReadingProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(defaultReading);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const localChanges = useRef<Partial<Preferences>>({});
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    let current = true;
    void AsyncStorage.getItem(storageKey).then((raw) => {
      if (!current || !raw) return;
      const value = JSON.parse(raw) as Partial<Preferences>;
      const saved = {
        scale: typeof value.scale === 'number' && value.scale >= 1 && value.scale <= 1.6 ? value.scale : 1,
        spaced: value.spaced === true,
        rate: typeof value.rate === 'number' && value.rate >= 0.72 && value.rate <= 1.08 ? value.rate : 0.92,
      };
      setPreferences({ ...saved, ...localChanges.current });
    }).catch(() => {}).finally(() => { if (current) setReady(true); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      writes.current = writes.current.then(() => AsyncStorage.setItem(storageKey, JSON.stringify(preferences)))
        .then(() => setError('')).catch(() => setError('Não foi possível salvar os ajustes de leitura.'));
    }, 150);
    return () => clearTimeout(timer);
  }, [preferences, ready]);

  const update = useCallback((changes: Partial<Preferences>) => {
    localChanges.current = { ...localChanges.current, ...changes };
    setPreferences((current) => ({ ...current, ...changes }));
  }, []);

  return <Context.Provider value={{ ...preferences, update, error }}>{children}</Context.Provider>;
}

export const useReading = () => useContext(Context);
