import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconStamp, PageHeading } from '@/components/Brand';
import { HomeCalendar, MonthSelector } from '@/components/HomeCalendar';
import { HomeEditor, labels, repeatLabels, type HomeDraft } from '@/components/HomeEditor';
import { PrototypePremium } from '@/components/PrototypePremium';
import { homeApi, type HomeData, type HomeInput, type HomeItem, type HomeKind } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { displayDate, localDate, money } from '@/lib/homeDates';
import { disableReminders, enableReminders, remindersEnabled, syncReminders } from '@/lib/homeReminders';
import { colors, font, page } from '@/theme';

const icons: Record<HomeKind, React.ComponentProps<typeof Feather>['name']> = {
  shopping: 'shopping-cart', stock: 'package', task: 'calendar', expense: 'dollar-sign',
};
const sections = Object.keys(labels) as HomeKind[];
export const houseTools: Record<HomeKind, { title: string; description: string; empty: string }> = {
  shopping: { title: 'Lista de compras', description: 'Anote o que falta e marque os itens quando comprar.', empty: 'Sua lista está vazia. Adicione um item ou importe os materiais de um guia.' },
  stock: { title: 'Estoque e validade', description: 'Acompanhe o que tem em casa e confira o que está perto de vencer.', empty: 'Adicione um produto para acompanhar a quantidade e a validade.' },
  task: { title: 'Agenda da casa', description: 'Organize limpeza e manutenção por data. Tarefas recorrentes ganham uma nova data ao concluir.', empty: 'Nenhuma tarefa neste período. Escolha uma data ou agende um novo cuidado.' },
  expense: { title: 'Gastos e contas', description: 'Registre despesas, acompanhe os totais do mês e marque as contas pagas.', empty: 'Nenhum gasto neste mês. Registre uma compra ou conta para começar.' },
};

export function HouseWorkspace({ part }: { part?: HomeKind }) {
  const router = useRouter();
  const { session } = useAuth();
  const userId = session?.user.id;
  const params = useLocalSearchParams<{ draft?: string; guideId?: string; guideTitle?: string }>();
  const consumed = useRef<string | undefined>(undefined);
  const request = useRef(0);
  const [data, setData] = useState<HomeData | null>(null);
  const [month, setMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [taskCategory, setTaskCategory] = useState<string | null>(null);
  const [draft, setDraft] = useState<HomeDraft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<HomeItem | null>(null);
  const [reminders, setReminders] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [notificationError, setNotificationError] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const id = ++request.current;
    setLoading(true);
    setError('');
    try {
      const result = await homeApi.list();
      if (id !== request.current) return;
      setData(result);
      try {
        const enabled = result.active && await remindersEnabled(userId);
        if (id !== request.current) return;
        setReminders(enabled);
        await syncReminders(result.active ? userId : null, result.items);
        if (id === request.current) setNotificationError(false);
      } catch {
        if (id === request.current) setNotificationError(true);
      }
    } catch (cause) {
      if (id === request.current) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar sua casa.');
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => {
    void load();
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') void load(); });
    return () => { subscription.remove(); request.current++; };
  }, [load]));

  useEffect(() => {
    if (part !== 'task' || !data?.active || !params.draft || !params.guideId || !params.guideTitle || consumed.current === params.draft) return;
    consumed.current = params.draft;
    setDraft({ kind: 'task', guide: { id: params.guideId, title: params.guideTitle } });
  }, [part, data?.active, params.draft, params.guideId, params.guideTitle]);

  async function save(input: HomeInput, current?: HomeItem) {
    await homeApi.save(input, current);
    await load();
    setMessage(input.kind === 'task' ? 'Tarefa agendada para ' + displayDate(input.dueOn) + '.' : 'Item salvo.');
  }

  async function update(action: () => Promise<string>) {
    if (mutating) return;
    setMutating(true);
    setError('');
    setMessage('');
    try {
      const note = await action();
      await load();
      setMessage(note);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a ação.');
    } finally {
      setMutating(false);
    }
  }

  async function changeReminderPreference() {
    if (!userId) return;
    await update(async () => {
      if (reminders) {
        await disableReminders(userId);
        return 'Lembretes deste aparelho desativados.';
      }
      return await enableReminders(userId)
        ? 'Lembretes ativados para este aparelho.'
        : 'Permita as notificações nas configurações do aparelho.';
    });
  }

  async function openCheckout(plan?: 'monthly' | 'annual') {
    await update(async () => {
      const { url } = plan ? await homeApi.checkout(plan) : await homeApi.portal();
      await WebBrowser.openBrowserAsync(url);
      return 'Confira o status do plano neste painel após concluir no portal de teste.';
    });
  }

  const monthKey = localDate(month).slice(0, 7);
  const entries = (data?.items ?? []).filter((item) => item.kind === part);
  const monthly = entries.filter((item) => item.dueOn?.startsWith(monthKey));
  const monthlyExpenses = monthly.reduce((total, item) => total + (item.amountCents ?? 0), 0);
  const pendingExpenses = monthly.reduce((total, item) => total + (item.done ? 0 : item.amountCents ?? 0), 0);
  const expenseCategories = new Map<string, number>();
  if (part === 'expense') {
    for (const entry of monthly) {
      const group = entry.category ?? 'Sem categoria';
      expenseCategories.set(group, (expenseCategories.get(group) ?? 0) + (entry.amountCents ?? 0));
    }
  }
  const tasks = monthly.filter((item) => !taskCategory || item.category === taskCategory);
  const rows = part === 'expense' ? monthly : part === 'task' ? tasks.filter((item) => !selectedDay || item.dueOn === selectedDay) : entries;
  const today = localDate();
  const defaultDate = monthKey === today.slice(0, 7) ? today : monthKey + '-01';
  const changeMonth = (value: Date) => { setMonth(value); setSelectedDay(null); };

  return (
    <SafeAreaView style={s.screen} edges={part ? ['bottom', 'left', 'right'] : ['top', 'left', 'right']}>
      <FlatList
        data={data?.active ? rows : []} keyExtractor={(entry) => entry.id} contentContainerStyle={s.content}
        refreshing={loading && !!data} onRefresh={load}
        ListHeaderComponent={(
          <>
            {part ? <Text style={s.intro}>{houseTools[part].description}</Text>
              : <PageHeading title="Minha casa" detail="Escolha a ferramenta que você quer usar." />}
            {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
            {!!message && <Text accessibilityLiveRegion="polite" style={s.notice}>{message}</Text>}
            {notificationError && <Text accessibilityRole="alert" style={s.error}>Não foi possível atualizar os lembretes deste aparelho.</Text>}
            {loading && !data && <ActivityIndicator color={colors.primary} style={s.loading} />}
            {!data && !!error && <Action title="Tentar novamente" icon="refresh-cw" onPress={load} />}
            {data?.active && !part ? (
              <>
                {data.preview && <Text style={s.preview}>Premium liberado para testes neste ambiente.</Text>}
                {sections.map((kind) => {
                  const items = data.items.filter((item) => item.kind === kind && (kind === 'stock' || !item.done));
                  return (
                    <Pressable key={kind} accessibilityRole="button"
                      onPress={() => router.push({ pathname: '/house/[tool]', params: { tool: kind } })}
                      style={s.tool}>
                      <IconStamp name={icons[kind]} />
                      <View style={s.entry}>
                        <Text style={s.toolTitle}>{houseTools[kind].title}</Text>
                        <Text style={s.note}>{houseTools[kind].description}</Text>
                        {items.length > 0 && <Text style={s.meta}>{items.length} {kind === 'stock' ? 'no estoque' : 'em aberto'}</Text>}
                      </View>
                      <Feather aria-hidden name="chevron-right" size={19} color={colors.primary} />
                    </Pressable>
                  );
                })}
              </>
            ) : data?.active && part ? (
              <>
                {(part === 'task' || part === 'expense') && <MonthSelector month={month} onChange={changeMonth} />}
                {part === 'task' && (
                  <>
                    <View style={s.taskCategories}>{[null, 'Limpeza', 'Manutenção'].map((value) => (
                      <Pressable key={value ?? 'all'} accessibilityRole="button" accessibilityState={{ selected: taskCategory === value }}
                        onPress={() => setTaskCategory(value)} style={[s.pill, taskCategory === value && s.pillOn]}>
                        <Text style={s.meta}>{value ?? 'Todas as tarefas'}</Text>
                      </Pressable>
                    ))}</View>
                    <HomeCalendar month={month} selected={selectedDay} onSelect={setSelectedDay}
                      scheduled={new Set(tasks.filter((item) => !item.done && item.dueOn).map((item) => item.dueOn!))} />
                  </>
                )}
                {part === 'expense' && <View style={s.total}>
                  <Text style={s.totalLabel}>Total do mês</Text>
                  <Text style={s.totalValue}>{money(monthlyExpenses)}</Text>
                  <Text style={s.totalLabel}>A pagar · {money(pendingExpenses)}</Text>
                  {[...expenseCategories].sort((first, second) => second[1] - first[1]).map(([name, total]) => (
                    <Text style={s.totalLabel} key={name}>{name} · {money(total)}</Text>
                  ))}
                </View>}
                <Action title={part === 'task' ? 'Agendar tarefa' : part === 'expense' ? 'Registrar gasto' : 'Adicionar item'}
                  icon="plus" primary onPress={() => setDraft({ kind: part, date: part === 'task' ? selectedDay ?? defaultDate : defaultDate })} />
              </>
            ) : data ? (
              <View style={s.panel}>
                <Text style={s.panelTitle}>Organize sua casa com o Premium</Text>
                <Text style={s.note}>Controle de compras e estoque, prazos de validade, calendário de limpeza e manutenção, gastos e lembretes.</Text>
                <PrototypePremium onActivated={load} />
                {data.billingAvailable ? (
                  <>
                    <Action title="Testar plano mensal" icon="credit-card" disabled={mutating} onPress={() => openCheckout('monthly')} />
                    <Action title="Testar plano anual" icon="credit-card" disabled={mutating} onPress={() => openCheckout('annual')} />
                  </>
                ) : null}
              </View>
            ) : null}
          </>
        )}
        ListEmptyComponent={data?.active && part ? <Text style={s.empty}>{houseTools[part].empty}</Text> : undefined}
        renderItem={({ item }) => (
          <View style={s.row}>
            <View style={s.rowTop}>
              {item.kind !== 'stock' && (
                <Pressable accessibilityRole="checkbox" aria-checked={item.done} accessibilityState={{ disabled: mutating }}
                  accessibilityLabel={item.kind === 'expense' ? 'Marcar conta como paga: ' + item.title : 'Marcar como concluído: ' + item.title}
                  disabled={mutating} onPress={() => update(async () => {
                    const changed = await homeApi.toggle(item, today);
                    return changed.dueOn !== item.dueOn ? 'Próxima tarefa em ' + displayDate(changed.dueOn) + '.' : 'Status atualizado.';
                  })} style={[s.checkbox, item.done && s.selected]}>
                  {item.done && <Feather aria-hidden name="check" color={colors.card} size={17} />}
                </Pressable>
              )}
              <View style={s.entry}>
                <Text style={[s.rowTitle, item.done && s.done]}>{item.title}</Text>
                <Text style={s.note}>{[
                  item.category, item.quantity, item.dueOn && displayDate(item.dueOn), item.amountCents && money(item.amountCents),
                  item.recurring !== 'none' && repeatLabels[item.recurring],
                  item.kind === 'expense' && (item.done ? 'Pago' : 'A pagar'),
                ].filter(Boolean).join(' · ')}</Text>
                {item.kind === 'task' && item.recurring !== 'none' && item.lastCompletedAt && (
                  <Text style={s.note}>Última conclusão em {new Date(item.lastCompletedAt).toLocaleDateString('pt-BR')}.</Text>
                )}
                {item.kind === 'stock' && item.dueOn && (
                  <Validity dueOn={item.dueOn} today={today} />
                )}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={'Editar ' + item.title} onPress={() => setDraft({ kind: item.kind, item })} style={s.icon}>
                <Feather aria-hidden name="edit-2" size={17} color={colors.primary} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={'Excluir ' + item.title} onPress={() => setPendingDelete(item)} style={s.icon}>
                <Feather aria-hidden name="trash-2" size={17} color={colors.muted} />
              </Pressable>
            </View>
            {pendingDelete?.id === item.id && (
              <View style={s.confirm}>
                <Text style={s.meta}>Excluir este item?</Text>
                <Pressable accessibilityRole="button" onPress={() => setPendingDelete(null)} style={s.icon}><Text style={s.meta}>Cancelar</Text></Pressable>
                <Pressable accessibilityRole="button" disabled={mutating} style={s.icon} onPress={() => update(async () => {
                  await homeApi.remove(item.id);
                  setPendingDelete(null);
                  return 'Item excluído.';
                })}><Text style={s.error}>Excluir</Text></Pressable>
              </View>
            )}
          </View>
        )}
        ListFooterComponent={data?.active && !part ? (
          <View style={s.footer}>
            <Text accessibilityRole="header" style={s.panelTitle}>Preferências e ajuda</Text>
            {Platform.OS !== 'web' && (
              <>
                <Action title={reminders ? 'Desativar lembretes deste aparelho' : 'Ativar lembretes neste aparelho'}
                  icon={reminders ? 'bell-off' : 'bell'} onPress={changeReminderPreference} disabled={mutating} />
                <Text style={s.note}>Os avisos locais são agendados às 9h. Para produtos, o aviso pode chegar três dias antes da validade.</Text>
              </>
            )}
            {data.serviceUrl && <Action title="Buscar ajuda profissional" icon="external-link"
              onPress={() => { if (data.serviceUrl) void WebBrowser.openBrowserAsync(data.serviceUrl); }} />}
            {data.subscription && (
              <View style={s.panel}>
                <Text style={s.note}>{data.subscription.cancelAtPeriodEnd ? 'Acesso até ' + new Date(data.subscription.endsAt).toLocaleDateString('pt-BR') : 'Assinatura Premium ativa'}</Text>
                {data.billingAvailable && <Action title="Gerenciar assinatura" icon="credit-card" disabled={mutating} onPress={() => openCheckout()} />}
              </View>
            )}
          </View>
        ) : undefined}
      />
      {draft && <HomeEditor draft={draft} close={() => setDraft(null)} save={save} />}
    </SafeAreaView>
  );
}

function Validity({ dueOn, today }: { dueOn: string; today: string }) {
  const days = Math.round((Date.parse(dueOn) - Date.parse(today)) / 86_400_000);
  if (days > 3) return null;
  return <Text style={[s.validity, days < 0 && s.error]}>
    {days < 0 ? 'Vencido' : days === 0 ? 'Vence hoje' : days === 1 ? 'Vence amanhã' : 'Vence em ' + days + ' dias'}
  </Text>;
}

function Action({ title, icon, onPress, disabled, primary }: {
  title: string; icon: React.ComponentProps<typeof Feather>['name']; onPress: () => void;
  disabled?: boolean; primary?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={[s.action, primary && s.selected, disabled && s.disabled]}>
      <Feather aria-hidden name={icon} size={18} color={primary ? colors.card : colors.primary} />
      <Text style={[s.actionText, primary && s.inverse]}>{title}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { ...page, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 24 },
  intro: { color: colors.muted, fontFamily: font.regular, fontSize: 15, lineHeight: 23, marginBottom: 12 },
  preview: { color: colors.primary, backgroundColor: colors.primaryLight, padding: 9, borderRadius: 10, marginBottom: 9, fontFamily: font.semibold, fontSize: 12 },
  tool: { alignItems: 'center', flexDirection: 'row', gap: 11, backgroundColor: colors.card, borderRadius: 15, borderWidth: 1, borderColor: colors.border, marginBottom: 9, padding: 13 },
  toolTitle: { color: colors.text, fontFamily: font.heavy, fontSize: 16 },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  inverse: { color: colors.card },
  note: { color: colors.muted, fontFamily: font.regular, fontSize: 13, lineHeight: 19, marginVertical: 3 },
  panel: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 8 },
  panelTitle: { color: colors.text, fontFamily: font.heavy, fontSize: 19 },
  action: { minHeight: 47, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 10, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 11, marginVertical: 7 },
  actionText: { flexShrink: 1, color: colors.primary, fontFamily: font.bold, fontSize: 14 },
  loading: { marginVertical: 20 },
  error: { color: colors.dangerText, fontFamily: font.bold, fontSize: 13, marginBottom: 5 },
  notice: { backgroundColor: colors.primaryLight, color: colors.primary, borderRadius: 9, padding: 8, marginBottom: 8, fontFamily: font.bold },
  empty: { color: colors.muted, fontFamily: font.regular, marginVertical: 13 },
  row: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: 13, padding: 10, marginBottom: 8 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowTitle: { color: colors.text, fontFamily: font.bold, fontSize: 15 },
  entry: { flex: 1, minWidth: 0 },
  done: { textDecorationLine: 'line-through', color: colors.muted },
  icon: { minWidth: 43, minHeight: 44, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  checkbox: { width: 38, height: 38, borderWidth: 1, borderColor: colors.border, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 3 },
  confirm: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6 },
  taskCategories: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 8 },
  pill: { borderRadius: 9, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, minHeight: 42, justifyContent: 'center', paddingHorizontal: 8 },
  pillOn: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  meta: { color: colors.primary, fontFamily: font.bold, fontSize: 12 },
  validity: { color: colors.warnText, fontFamily: font.bold, fontSize: 12 },
  total: { backgroundColor: colors.dark, padding: 14, borderRadius: 14, gap: 4 },
  totalLabel: { color: colors.neutral, fontFamily: font.semibold, fontSize: 13 },
  totalValue: { color: colors.card, fontFamily: font.heavy, fontSize: 26 },
  footer: { gap: 4, marginTop: 8 },
  disabled: { opacity: 0.6 },
});
