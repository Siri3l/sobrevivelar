import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { colors, font, riskLabel } from '@/theme';

export function RiskBadge({ risk }: { risk: string }) {
  const danger = risk === 'high' || risk === 'emergency';
  const low = risk === 'low';
  const ink = danger ? colors.dangerText : low ? colors.graphite : colors.warnText;
  const background = danger ? colors.dangerBg : low ? colors.neutral : colors.warnBg;
  return (
    <View style={[s.b, { backgroundColor: background }]}>
      <Feather aria-hidden name={low ? 'shield' : 'alert-triangle'} size={13} color={ink} />
      <Text style={[s.t, { color: ink }]}>{riskLabel[risk] ?? risk}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  b: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 18, paddingHorizontal: 9, paddingVertical: 4 },
  t: { fontSize: 11, fontFamily: font.bold },
});
