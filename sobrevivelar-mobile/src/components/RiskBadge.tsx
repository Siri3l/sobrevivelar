import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, riskLabel } from '@/theme';

export function RiskBadge({ risk }: { risk: string }) {
  if (risk === 'low') return null;
  const danger = risk === 'high' || risk === 'emergency';
  return (
    <View style={[s.b, { backgroundColor: danger ? colors.dangerBg : colors.warnBg }]}>
      <Text style={[s.t, { color: danger ? colors.dangerText : colors.warnText }]}>{riskLabel[risk] ?? risk}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  b: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6 },
  t: { fontSize: 12, fontWeight: '700' },
});
