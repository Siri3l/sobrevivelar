import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Frequency, HomeInput, HomeItem, HomeKind } from '@/lib/api';
import { displayDate, localDate, readDate, readMoney } from '@/lib/homeDates';
import { colors, font, page } from '@/theme';

export const labels: Record<HomeKind, string> = { shopping: 'Compras', stock: 'Estoque', task: 'Agenda', expense: 'Gastos' };
export const repeatLabels: Record<Frequency, string> = {
  none: 'Uma vez', weekly: 'Semanal', monthly: 'Mensal', quarterly: 'Trimestral', yearly: 'Anual',
};

export type HomeDraft = { kind: HomeKind; item?: HomeItem; guide?: { id: string; title: string }; date?: string };

export function HomeEditor({ draft, close, save }: {
  draft: HomeDraft;
  close: () => void;
  save: (input: HomeInput, item?: HomeItem) => Promise<void>;
}) {
  const { kind, item, guide } = draft;
  const [title, setTitle] = useState(item?.title ?? guide?.title ?? '');
  const [category, setCategory] = useState(item?.category ?? (kind === 'task' ? 'Limpeza' : ''));
  const [quantity, setQuantity] = useState(item?.quantity ?? '');
  const [date, setDate] = useState(item ? displayDate(item.dueOn) : kind === 'task' || kind === 'expense' ? displayDate(draft.date ?? localDate()) : '');
  const [amount, setAmount] = useState(item?.amountCents ? (item.amountCents / 100).toFixed(2).replace('.', ',') : '');
  const [recurring, setRecurring] = useState<Frequency>(item?.recurring ?? 'none');
  const [notify, setNotify] = useState(item?.notify ?? (kind === 'stock' || kind === 'task'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (busy) return;
    if (!title.trim()) return setError('Informe um nome.');
    const dueOn = kind === 'shopping' ? null : readDate(date);
    if (kind !== 'shopping' && (date.trim() || kind !== 'stock') && !dueOn) return setError('Informe uma data válida no formato DD/MM/AAAA.');
    const amountCents = kind === 'expense' ? readMoney(amount) : null;
    if (kind === 'expense' && !amountCents) return setError('Informe um valor em reais, como 35,90.');
    setBusy(true);
    setError('');
    try {
      await save({
        kind, title, category: category.trim() || null, quantity: quantity.trim() || null,
        dueOn, amountCents, recurring, notify: notify && !!dueOn, guideId: item?.guideId ?? guide?.id ?? null,
      }, item);
      close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) close(); }}>
      <SafeAreaView style={s.screen}>
          <ScrollView contentContainerStyle={s.content} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled">
            <View style={s.header}>
              <Text accessibilityRole="header" style={s.title}>{item ? 'Editar' : 'Adicionar em'} {labels[kind]}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar formulário" disabled={busy} onPress={close} style={s.close}>
                <Feather aria-hidden name="x" size={22} color={colors.primary} />
              </Pressable>
            </View>
            <Field label="Nome" value={title} onChangeText={setTitle} maxLength={120} />
            {kind === 'task' ? (
              <>
                <Text style={s.label}>Tipo de tarefa</Text>
                <View style={s.choices}>{['Limpeza', 'Manutenção'].map((option) =>
                  <Choice key={option} option={option} current={category === option} select={() => setCategory(option)} />)}</View>
              </>
            ) : <Field label="Categoria (opcional)" value={category} onChangeText={setCategory} maxLength={48} />}
            {(kind === 'shopping' || kind === 'stock') && (
              <Field label="Quantidade (opcional)" value={quantity} onChangeText={setQuantity} maxLength={48} placeholder="Ex.: 2 unidades" />
            )}
            {kind !== 'shopping' && <Field label={kind === 'stock' ? 'Validade (opcional)' : kind === 'expense' ? 'Data do gasto ou vencimento' : 'Data da tarefa'}
              value={date} onChangeText={setDate} maxLength={10} placeholder="DD/MM/AAAA" />}
            {kind === 'expense' && <Field label="Valor em reais" value={amount} onChangeText={setAmount} maxLength={14} placeholder="Ex.: 35,90" decimal />}
            {kind === 'task' && (
              <>
                <Text style={s.label}>Repetir</Text>
                <View style={s.choices}>{(Object.keys(repeatLabels) as Frequency[]).map((option) =>
                  <Choice key={option} option={repeatLabels[option]} current={recurring === option} select={() => setRecurring(option)} />)}</View>
              </>
            )}
            {kind !== 'shopping' && (
              <View style={s.switch}>
                <Text style={s.label}>Lembrar neste aparelho</Text>
                <Switch accessibilityLabel="Lembrar deste item" value={notify} onValueChange={setNotify} trackColor={{ false: colors.muted, true: colors.primary }} />
              </View>
            )}
            {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
            <Pressable accessibilityRole="button" disabled={busy} style={[s.save, busy && s.disabled]} onPress={submit}>
              <Text style={s.saveText}>{busy ? 'Salvando…' : 'Salvar'}</Text>
            </Pressable>
          </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function Field({ label, decimal, ...props }: {
  label: string; value: string; onChangeText: (value: string) => void;
  maxLength: number; placeholder?: string; decimal?: boolean;
}) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} {...props} keyboardType={decimal ? 'decimal-pad' : 'default'}
        placeholderTextColor={colors.muted} style={s.input} />
    </View>
  );
}

function Choice({ option, current, select }: { option: string; current: boolean; select: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: current }} onPress={select} style={[s.choice, current && s.selected]}>
      <Text style={[s.label, current && s.selectedText]}>{option}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { ...page, padding: 20, gap: 13 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, color: colors.text, fontFamily: font.heavy, fontSize: 25 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  field: { gap: 6 },
  label: { color: colors.text, fontFamily: font.bold, fontSize: 14 },
  input: { borderRadius: 12, minHeight: 49, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, padding: 12, fontFamily: font.regular, color: colors.text, fontSize: 16 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  choice: { minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10, justifyContent: 'center' },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  selectedText: { color: colors.card },
  switch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  save: { padding: 13, backgroundColor: colors.primary, minHeight: 48, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: colors.card, fontFamily: font.heavy, fontSize: 15 },
  error: { color: colors.dangerText, fontFamily: font.bold },
  disabled: { opacity: 0.6 },
});
