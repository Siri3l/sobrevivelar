import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';

/** Renderizador mínimo: títulos (#), listas (- ) e parágrafos. */
export function Markdown({ text }: { text: string }) {
  return (
    <View>
      {text.split('\n').map((raw, i) => {
        const line = raw.trim().replace(/\*\*/g, '');
        if (!line) return null;
        const h = line.match(/^#{1,6}\s+(.*)$/);
        if (h) return <Text key={i} style={s.h}>{h[1]}</Text>;
        const b = line.match(/^[-*]\s+(.*)$/);
        if (b) return <Text key={i} style={s.p}>{'\u2022  ' + b[1]}</Text>;
        return <Text key={i} style={s.p}>{line}</Text>;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: 18, marginBottom: 6 },
  p: { fontSize: 16, lineHeight: 24, color: colors.text, marginBottom: 6 },
});
