import Slider from '@react-native-community/slider';
import { StyleSheet } from 'react-native';
import { colors } from '@/theme';

export function FontSizeSlider({ percent, onChange }: { percent: number; onChange: (value: number) => void }) {
  return <Slider style={s.control} minimumValue={100} maximumValue={160} step={5} value={percent}
    minimumTrackTintColor={colors.primary} maximumTrackTintColor={colors.border} thumbTintColor={colors.primary}
    accessibilityLabel="Tamanho da fonte" accessibilityValue={{ min: 100, max: 160, now: percent, text: percent + ' por cento' }}
    onValueChange={onChange} />;
}

const s = StyleSheet.create({ control: { flex: 1, minHeight: 44 } });
