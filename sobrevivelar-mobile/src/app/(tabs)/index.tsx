import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/AccessibleText';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconStamp, PageHeading } from '@/components/Brand';
import { RiskBadge } from '@/components/RiskBadge';
import { VoiceSearch } from '@/components/VoiceSearch';
import { api, GuidePreview, SearchResponse } from '@/lib/api';
import { colors, font, page } from '@/theme';

export default function Guides() {
  const router = useRouter();
  const [guides, setGuides] = useState<GuidePreview[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const searchRequest = useRef(0);

  async function loadGuides() {
    setCatalogError('');
    setCatalogLoading(true);
    try {
      setGuides(await api.guides());
    } catch (error) {
      setCatalogError(error instanceof Error ? error.message : 'Não foi possível carregar os guias.');
    } finally {
      setCatalogLoading(false);
    }
  }

  useEffect(() => { void loadGuides(); }, []);

  async function runSearch(value: string) {
    const text = value.trim();
    if (text.length < 2) return;
    Keyboard.dismiss();
    const request = ++searchRequest.current;
    setSubmitted(true);
    setSearching(true);
    setSearchError('');
    setResults(null);
    try {
      const response = await api.search(text);
      if (request === searchRequest.current) setResults(response);
    } catch (error) {
      if (request === searchRequest.current) {
        setSearchError(error instanceof Error ? error.message : 'Não foi possível realizar a busca.');
      }
    } finally {
      if (request === searchRequest.current) setSearching(false);
    }
  }

  const search = () => runSearch(query);

  function clearSearch() {
    searchRequest.current++;
    setQuery('');
    setResults(null);
    setSubmitted(false);
    setSearching(false);
    setSearchError('');
  }

  const categories = [...new Set(guides.flatMap((guide) => guide.category ? [guide.category] : []))];
  const cards = submitted
    ? (results?.results ?? []).map((result) => ({
        id: result.guide_id, title: result.title,
        summary: result.snippet.replace(/(^|\s)#{1,6}\s+/g, '$1').replace(/\s+/g, ' ').trim(),
        category: guides.find((guide) => guide.id === result.guide_id)?.category ?? result.section,
        risk_level: result.risk_level,
      }))
    : guides.filter((guide) => category === null || guide.category === category);
  const loading = submitted ? searching : catalogLoading;
  const error = submitted ? searchError : catalogError;

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag"
        ListHeaderComponent={(
          <>
            <PageHeading title="Guias para o seu lar" detail="Orientações práticas para cuidar da casa com mais segurança."
              action={<Pressable accessibilityRole="button" onPress={() => router.push('/accessibility')} style={s.access}>
                <Feather aria-hidden name="volume-2" size={18} color={colors.primary} />
                <Text style={s.accessText}>Acessibilidade</Text>
              </Pressable>} />
            <Text style={s.label}>O que você quer aprender?</Text>
            <View style={s.search}>
              <TextInput
                accessibilityLabel="Buscar guias"
                style={s.input}
                placeholder="Busque um cuidado da casa"
                placeholderTextColor={colors.muted}
                value={query}
                onChangeText={(text) => text ? setQuery(text) : clearSearch()}
                onSubmitEditing={search}
                returnKeyType="search"
                maxLength={300}
              />
              {!!query && (
                <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={clearSearch} style={s.searchAction}>
                  <Feather aria-hidden name="x" size={19} color={colors.muted} />
                </Pressable>
              )}
              <Pressable accessibilityRole="button" accessibilityLabel="Buscar" onPress={search} disabled={query.trim().length < 2} style={s.searchAction}>
                <Feather aria-hidden name="search" size={21} color={colors.primary} />
              </Pressable>
            </View>
            <VoiceSearch onTranscript={(text) => { setQuery(text); void runSearch(text); }} />
            {!submitted && <View style={s.filters}>
              {['Pia não escoa', 'Mofo na parede', 'Insetos em casa'].map((example) => (
                <Pressable key={example} accessibilityRole="button" accessibilityLabel={`Buscar ${example}`}
                  onPress={() => { setQuery(example); void runSearch(example); }} style={s.filter}>
                  <Text style={s.filterLabel}>{example}</Text>
                </Pressable>
              ))}
            </View>}
            {!submitted && categories.length > 0 && (
              <View style={s.filters}>
                {[null, ...categories].map((name) => (
                  <Pressable
                    key={name ?? 'all'}
                    accessibilityRole="button"
                    accessibilityState={{ selected: name === category }}
                    onPress={() => setCategory(name)}
                    style={[s.filter, name === null ? s.filterAll : s.filterCategory, name === category && s.filterActive]}
                  >
                    {name === null && <Feather aria-hidden name="grid" size={16} color={name === category ? colors.card : colors.primary} />}
                    <Text style={[s.filterLabel, name === category && s.filterLabelActive]}>{name ?? 'Todas as categorias'}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            <Text accessibilityRole="header" style={s.sectionTitle}>{submitted ? 'Resultados da busca' : 'Comece por aqui'}</Text>
            {results?.low_confidence && (
              <Text style={s.notice}>Os resultados podem ter relação limitada com a busca. Tente descrever o problema de outra forma.</Text>
            )}
          </>
        )}
        ListEmptyComponent={loading ? (
          <View style={s.empty}>
            <ActivityIndicator accessibilityLabel="Carregando guias" color={colors.primary} style={s.loading} />
            <Text accessibilityLiveRegion="polite" style={s.emptyText}>{searching ? 'Buscando nos guias…' : 'Carregando os guias…'} A primeira conexão pode demorar cerca de um minuto.</Text>
          </View>
        ) : error ? (
          <View style={s.empty}>
            <Text accessibilityRole="alert" style={s.error}>{error}</Text>
            <Pressable accessibilityRole="button" onPress={submitted ? search : loadGuides}>
              <Text style={s.retry}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={s.emptyText}>{submitted ? 'Nenhum guia encontrado para essa busca.' : 'Nenhum guia disponível nesta categoria.'}</Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/guide/[id]', params: { id: item.id } })}
            style={({ pressed }) => [s.card, pressed && s.pressed]}
          >
            <View style={s.cardBody}>
              {!!item.category && <Text style={s.meta}>{item.category}</Text>}
              <Text style={s.cardTitle}>{item.title}</Text>
              {!!item.summary && <Text style={s.summary} numberOfLines={3}>{item.summary}</Text>}
              <RiskBadge risk={item.risk_level} />
            </View>
            <Feather aria-hidden name="chevron-right" size={21} color={colors.primary} />
          </Pressable>
        )}
        ListFooterComponent={(
          <Pressable accessibilityRole="button" onPress={() => router.navigate('/chat')} style={s.assistant}>
            <IconStamp name="message-circle" />
            <View style={s.assistantBody}>
              <Text style={s.assistantTitle}>Perguntar ao assistente</Text>
              <Text style={s.assistantDetail}>Encontre orientação nos guias.</Text>
            </View>
            <Feather aria-hidden name="arrow-right" size={20} color={colors.card} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { ...page, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 24 },
  label: { color: colors.text, fontFamily: font.bold, fontSize: 14, marginBottom: 8 },
  search: { flexDirection: 'row', alignItems: 'center', minHeight: 54, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingRight: 3 },
  input: { flex: 1, paddingHorizontal: 13, paddingVertical: 13, color: colors.text, fontFamily: font.regular, fontSize: 15 },
  searchAction: { height: 44, width: 42, alignItems: 'center', justifyContent: 'center' },
  access: { minHeight: 44, paddingHorizontal: 10, borderRadius: 10, gap: 6, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryLight },
  accessText: { color: colors.primary, fontFamily: font.bold, fontSize: 12 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 11, borderColor: colors.border, borderWidth: 1, backgroundColor: colors.card },
  filterAll: { width: '100%' },
  filterCategory: { flexGrow: 1 },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterLabel: { color: colors.text, fontFamily: font.bold, fontSize: 13 },
  filterLabelActive: { color: colors.card },
  sectionTitle: { color: colors.text, fontFamily: font.heavy, fontSize: 22, marginTop: 23, marginBottom: 12, letterSpacing: -0.35 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 15, marginBottom: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.card },
  cardBody: { flex: 1, alignItems: 'flex-start', gap: 5 },
  pressed: { backgroundColor: colors.primaryLight },
  meta: { color: colors.primary, fontFamily: font.bold, fontSize: 12 },
  cardTitle: { color: colors.text, fontFamily: font.heavy, fontSize: 17, lineHeight: 23 },
  summary: { color: colors.muted, fontFamily: font.regular, fontSize: 13, lineHeight: 19, marginBottom: 3 },
  notice: { padding: 12, borderRadius: 12, marginBottom: 10, color: colors.warnText, backgroundColor: colors.warnBg, fontFamily: font.semibold, lineHeight: 20 },
  loading: { marginVertical: 20 },
  empty: { alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  emptyText: { color: colors.muted, fontFamily: font.regular, marginBottom: 10 },
  error: { color: colors.dangerText, fontFamily: font.semibold },
  retry: { color: colors.primary, fontFamily: font.bold, paddingVertical: 10 },
  assistant: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, padding: 14, borderRadius: 16, backgroundColor: colors.dark },
  assistantBody: { flex: 1 },
  assistantTitle: { color: colors.card, fontFamily: font.bold, fontSize: 15 },
  assistantDetail: { color: colors.neutral, fontFamily: font.regular, fontSize: 12, marginTop: 2 },
});
