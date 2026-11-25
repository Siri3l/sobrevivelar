import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { colors, font } from '@/theme';

type Kind = 'warning' | 'materials' | 'process' | 'text';
export interface GuideItem { key: string; text: string }
interface Section {
  title?: string;
  kind: Kind;
  items: GuideItem[];
}

const bullet = /^([-*•]|\d+[.)])\s+/;
const warningTitle = /^(atenção|aviso|antes de começar|segurança)(?:$|\s|:)/i;

export function guideSections(body: string): Section[] {
  const blocks: { title?: string; lines: string[] }[] = [{ lines: [] }];
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim().replace(/\*\*/g, '');
    if (!line) continue;
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) blocks.push({ title: heading[1], lines: [] });
    else blocks[blocks.length - 1].lines.push(line);
  }
  const sections = blocks.flatMap(({ title, lines }, index) => {
    if (!title && !lines.length) return [];
    const kind: Kind = warningTitle.test(title ?? '') ? 'warning'
      : /materiais|utensílios/i.test(title ?? '') ? 'materials'
      : /^(passos?\b|etapas?\b|preparo\b|procedimento\b|execução\b)/i.test(title ?? '')
        || lines.some((line) => /^\d+[.)]\s/.test(line)) ? 'process' : 'text';
    const contents = lines.flatMap((line) => {
      const text = line.replace(bullet, '');
      if (bullet.test(line)) return [text];
      if (kind === 'materials' && text.includes(',')) {
        return text.split(/,\s*|\s+e\s+(?=[^,]+$)/i).map((part) => part.trim().replace(/\.$/, '')).filter(Boolean);
      }
      if (kind === 'process') return text.replace(/([.!?])\s+(?=[A-ZÀ-ÖØ-Þ])/gu, '$1\n').split('\n');
      return [text];
    });
    return [{ title, kind, items: contents.map((text, position) => ({ key: index + ':' + position, text })) }];
  });
  return [
    ...sections.filter((section) => section.kind === 'warning'),
    ...sections.filter((section) => section.kind === 'materials'),
    ...sections.filter((section) => section.kind !== 'warning' && section.kind !== 'materials'),
  ];
}

export function Markdown({ sections, done, toggle, ready }: {
  sections: Section[]; done: ReadonlySet<string>; toggle: (key: string) => void; ready: boolean;
}) {
  let step = 0;
  return (
    <View style={s.sections}>
      {sections.map(({ title, kind, items }, position) => {
        const isWarning = kind === 'warning';
        const materials = kind === 'materials';
        const checkable = materials || kind === 'process';
        return (
          <View key={position} style={[s.section, isWarning && s.warning, materials && s.materials]}>
            {!!title && (
              <View style={s.heading}>
                {isWarning && <Feather aria-hidden name="alert-triangle" size={20} color={colors.warnText} />}
                {materials && <Feather aria-hidden name="tool" size={22} color={colors.primary} />}
                <Text accessibilityRole="header" style={[s.title, isWarning && s.warningTitle]}>{title}</Text>
              </View>
            )}
            {materials && (
              <Text style={s.note}>Marque o que já separou. {items.filter((item) => done.has(item.key)).length} de {items.length} materiais.</Text>
            )}
            {items.map((item) => {
              if (!checkable) return <Text key={item.key} style={s.body}>{item.text}</Text>;
              const complete = done.has(item.key);
              const number = materials ? null : ++step;
              return (
                <Pressable key={item.key} accessibilityRole="checkbox" aria-checked={complete}
                  accessibilityLabel={number ? 'Etapa ' + number + '. ' + item.text : item.text}
                  disabled={!ready} onPress={() => toggle(item.key)}
                  style={[s.checkRow, number !== null && s.stepRow, complete && s.complete]}>
                  <View style={[s.box, complete && s.boxOn]}>
                    {complete && <Feather aria-hidden name="check" size={15} color={colors.card} />}
                  </View>
                  <View style={s.taskText}>
                    {number !== null && <Text style={s.stepLabel}>Etapa {number}</Text>}
                    <Text style={s.body}>{item.text}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  sections: { gap: 22 },
  section: { gap: 9 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  title: { flexShrink: 1, fontFamily: font.heavy, fontSize: 21, lineHeight: 28, color: colors.text },
  body: { color: colors.text, fontFamily: font.regular, fontSize: 15, lineHeight: 23 },
  note: { fontFamily: font.regular, color: colors.muted, fontSize: 13, lineHeight: 20 },
  warning: { backgroundColor: colors.warnBg, padding: 15, borderRadius: 14 },
  warningTitle: { color: colors.warnText, fontSize: 17 },
  materials: { backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.border, padding: 14, borderRadius: 14 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 9, minHeight: 44, borderRadius: 10, backgroundColor: colors.card },
  stepRow: { borderWidth: 1, borderColor: colors.border, padding: 12 },
  complete: { backgroundColor: colors.neutral },
  box: { width: 22, height: 22, marginTop: 1, borderWidth: 1.5, borderColor: colors.primary, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary },
  taskText: { flex: 1, minWidth: 0 },
  stepLabel: { fontFamily: font.heavy, color: colors.primary, marginBottom: 3, fontSize: 13 },
});
