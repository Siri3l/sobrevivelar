import Feather from '@expo/vector-icons/Feather';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { FontSizeSlider } from '@/components/FontSizeSlider';
import { ReadAloud } from '@/components/ReadAloud';
import { useNarrator } from '@/lib/narrator';
import { defaultReading, useReading } from '@/lib/readingPreferences';
import { colors, font, page } from '@/theme';

const speeds = [{ title: 'Lenta', rate: 0.76 }, { title: 'Normal', rate: 0.92 }, { title: 'Rápida', rate: 1.08 }];

export default function Accessibility() {
  const { enabled, setEnabled, error: narrationError } = useNarrator();
  const { scale, spaced, rate, update, error: readingError } = useReading();
  const percent = Math.round(scale * 100);
  const resize = (value: number) => update({ scale: Math.max(1, Math.min(1.6, Math.round(value * 20) / 20)) });

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Text accessibilityRole="header" style={s.title}>Ajustes de leitura</Text>
      <View style={s.card}>
        <Text accessibilityRole="header" style={s.optionTitle}>Tamanho da fonte</Text>
        <Text accessibilityLiveRegion="polite" selectable={false} style={s.detail}>{percent}%</Text>
        <View style={s.sliderRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Diminuir tamanho da fonte"
            disabled={scale <= 1} onPress={() => resize(scale - 0.05)} style={s.scaleButton}>
            <Feather aria-hidden name="minus" size={20} color={colors.primary} />
          </Pressable>
          <FontSizeSlider percent={percent} onChange={(value) => resize(value / 100)} />
          <Pressable accessibilityRole="button" accessibilityLabel="Aumentar tamanho da fonte"
            disabled={scale >= 1.6} onPress={() => resize(scale + 0.05)} style={s.scaleButton}>
            <Feather aria-hidden name="plus" size={20} color={colors.primary} />
          </Pressable>
        </View>
        <Text style={s.example}>Exemplo de leitura em um guia.</Text>
        <View style={s.option}>
          <Text style={s.optionTitle}>Mais espaço entre as linhas</Text>
          <Switch accessibilityLabel="Mais espaço entre as linhas" value={spaced} onValueChange={(value) => update({ spaced: value })} trackColor={s.track} />
        </View>
        <Pressable accessibilityRole="button" style={s.reset} onPress={() => update(defaultReading)}>
          <Text style={s.resetLabel}>Restaurar ajustes de leitura</Text>
        </Pressable>
      </View>
      <View style={s.card}>
        <Text accessibilityRole="header" style={s.optionTitle}>Modo narrador</Text>
        <View style={s.option}>
          <Text style={s.optionTitle}>Narração automática</Text>
          <Switch accessibilityLabel="Narração automática" value={enabled} onValueChange={setEnabled} trackColor={s.track} />
        </View>
        <Text style={s.detail}>Leia os guias e as novas respostas do assistente em voz alta.</Text>
        <Text style={s.optionTitle}>Velocidade de leitura</Text>
        <View style={s.speedRow}>
          {speeds.map((speed) => (
            <Pressable key={speed.title} accessibilityRole="button" accessibilityState={{ selected: rate === speed.rate }}
              onPress={() => update({ rate: speed.rate })} style={[s.speed, rate === speed.rate && s.speedOn]}>
              <Text style={[s.resetLabel, rate === speed.rate && s.inverse]}>{speed.title}</Text>
            </Pressable>
          ))}
        </View>
        <ReadAloud id="accessibility-example" text="Este é um exemplo da narração em português do SobreviveLar." />
      </View>
      {!!(readingError || narrationError) && <Text accessibilityRole="alert" style={s.error}>{readingError || narrationError}</Text>}
    </ScrollView>
  );
}

const s = {
  ...StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { ...page, padding: 20, gap: 14 },
    title: { color: colors.text, fontFamily: font.heavy, fontSize: 27 },
    card: { gap: 10, padding: 14, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
    option: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    optionTitle: { color: colors.text, fontFamily: font.bold, fontSize: 15, flexShrink: 1 },
    detail: { fontFamily: font.regular, fontSize: 14, lineHeight: 21, color: colors.muted },
    example: { padding: 10, borderRadius: 8, backgroundColor: colors.bg, fontFamily: font.regular, color: colors.text, fontSize: 16, lineHeight: 23 },
    sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    scaleButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight, borderRadius: 9 },
    speedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    speed: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 9, backgroundColor: colors.primaryLight },
    speedOn: { backgroundColor: colors.primary },
    inverse: { color: colors.card },
    reset: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
    resetLabel: { fontFamily: font.bold, color: colors.primary, fontSize: 13 },
    error: { color: colors.dangerText, fontFamily: font.bold },
  }),
  track: { false: colors.muted, true: colors.primary },
};
