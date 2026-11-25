import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { displayDate, localDate } from '@/lib/homeDates';
import { colors, font } from '@/theme';

export function MonthSelector({ month, onChange }: { month: Date; onChange: (date: Date) => void }) {
  const shift = (step: number) => onChange(new Date(month.getFullYear(), month.getMonth() + step, 1));
  const name = month.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior" onPress={() => shift(-1)} style={s.arrow}>
        <Feather aria-hidden name="chevron-left" size={22} color={colors.primary} />
      </Pressable>
      <Text accessibilityLiveRegion="polite" style={s.month}>
        {name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1)}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={() => shift(1)} style={s.arrow}>
        <Feather aria-hidden name="chevron-right" size={22} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const weekdays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function HomeCalendar({ month, selected, onSelect, scheduled }: {
  month: Date; selected: string | null; onSelect: (date: string | null) => void; scheduled: Set<string>;
}) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const rows = Math.ceil((first.getDay() + days) / 7);

  return (
    <View style={s.grid}>
      <View style={s.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {weekdays.map((day, index) => <Text key={index} style={s.weekday}>{day}</Text>)}
      </View>
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} style={s.row}>
          {Array.from({ length: 7 }, (_, column) => {
            const day = row * 7 + column + 1 - first.getDay();
            if (day < 1 || day > days) return <View key={column} style={s.cell} />;
            const date = localDate(new Date(month.getFullYear(), month.getMonth(), day));
            const active = date === selected;
            const marked = scheduled.has(date);
            return (
              <Pressable key={column} accessibilityRole="button" accessibilityState={{ selected: active }}
                accessibilityLabel={displayDate(date) + (marked ? ', com tarefas' : '')}
                onPress={() => onSelect(active ? null : date)} style={[s.cell, active && s.selected]}>
                <Text style={[s.day, active && s.inverse]}>{day}</Text>
                {marked && <View style={[s.dot, active && s.dotInverse]} />}
              </Pressable>
            );
          })}
        </View>
      ))}
      {selected && (
        <Pressable accessibilityRole="button" onPress={() => onSelect(null)} style={s.clear}>
          <Text style={s.clearText}>Mostrar mês inteiro</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  month: { color: colors.text, fontFamily: font.heavy, fontSize: 16 },
  grid: { gap: 2, paddingHorizontal: 6, borderRadius: 12, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
  row: { flexDirection: 'row', gap: 1 },
  cell: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  weekday: { flex: 1, textAlign: 'center', paddingVertical: 5, color: colors.muted, fontFamily: font.bold },
  day: { color: colors.text, fontFamily: font.bold },
  selected: { backgroundColor: colors.primary },
  inverse: { color: colors.card },
  dot: { width: 4, height: 4, backgroundColor: colors.brand, borderRadius: 2, marginTop: 3 },
  dotInverse: { backgroundColor: colors.card },
  clear: { minHeight: 44, alignSelf: 'center', justifyContent: 'center' },
  clearText: { color: colors.primary, fontFamily: font.bold },
});
