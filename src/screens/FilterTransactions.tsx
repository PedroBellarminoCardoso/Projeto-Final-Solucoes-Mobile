import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { FilterResultCard } from '../components/FilterResultCard';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/SettingsContext';
import { ThemeColors } from '../theme/colors';
import { getTotals } from '../utils/calculations';
import { formatCurrency } from '../utils/currency';
import {
  applyTransactionFilters,
  describeFilters,
  FilterPeriod,
  FilterTypeValue,
  formatDateInput,
  getCategoryOptions,
  getDefaultFilters,
  getFilterSummaryLine,
  getPeriodRange,
  getPresetDates,
  TransactionFilters
} from '../utils/filters';
import { fonts } from '../theme/fonts';

const TYPE_OPTIONS: { key: FilterTypeValue; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'income', label: 'Receitas' },
  { key: 'expense', label: 'Despesas' }
];

const PERIOD_OPTIONS: { key: FilterPeriod; label: string }[] = [
  { key: 'thisMonth', label: 'Este mês' },
  { key: 'lastMonth', label: 'Mês passado' },
  { key: 'custom', label: 'Personalizar' }
];

export function FilterTransactionsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { transactions, filters, filtersApplied, applyFilters, clearFilters, hideValues } = useFinance();
  const [draft, setDraft] = useState<TransactionFilters>(() => (filtersApplied ? filters : getDefaultFilters()));

  const range = getPeriodRange(draft);
  const results = useMemo(() => applyTransactionFilters(transactions, draft), [transactions, draft]);
  const totals = getTotals(results);
  const categoryOptions = getCategoryOptions(draft.type);
  const mask = (value: number) => (hideValues ? 'R$ •••' : formatCurrency(value));

  const setType = (type: FilterTypeValue) => {
    const allowed = getCategoryOptions(type).map(cat => cat.name);
    setDraft(prev => ({ ...prev, type, categories: prev.categories.filter(name => allowed.includes(name)) }));
  };

  const toggleCategory = (name: string) => {
    setDraft(prev => ({
      ...prev,
      categories: prev.categories.includes(name)
        ? prev.categories.filter(item => item !== name)
        : [...prev.categories, name]
    }));
  };

  const setPeriod = (period: FilterPeriod) => {
    if (period === 'custom') {
      setDraft(prev => ({ ...prev, period }));
      return;
    }
    setDraft(prev => ({ ...prev, period, ...getPresetDates(period) }));
  };

  const handleClearAll = () => {
    setDraft(getDefaultFilters());
    clearFilters();
  };

  const handleApply = () => {
    if (!range) return;
    applyFilters(draft);
    navigation.goBack();
  };

  return (
    <Screen
      title="Filtrar extrato"
      subtitle="Encontre exatamente o que procura."
      onBack={() => navigation.goBack()}
      rightAction={
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton} accessibilityLabel="Fechar">
          <Feather name="x" size={18} color={colors.primary} />
        </TouchableOpacity>
      }
    >
      <View style={styles.topRow}>
        <Text style={styles.topLabel}>Filtros personalizados</Text>
        <TouchableOpacity onPress={handleClearAll}>
          <Text style={styles.link}>Limpar tudo</Text>
        </TouchableOpacity>
      </View>

      {/* Tipo de lançamento */}
      <Text style={styles.sectionTitle}>Tipo de lançamento</Text>
      <View style={styles.pillsRow}>
        {TYPE_OPTIONS.map(option => {
          const active = draft.type === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              onPress={() => setType(option.key)}
              style={[styles.pill, active && styles.pillActive]}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.divider} />

      {/* Categorias */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categorias</Text>
        <Text style={styles.link}>
          {draft.categories.length === 0
            ? 'Todas'
            : `${draft.categories.length} ${draft.categories.length === 1 ? 'selecionada' : 'selecionadas'}`}
        </Text>
      </View>
      <View style={styles.grid}>
        {categoryOptions.map(cat => {
          const selected = draft.categories.includes(cat.name);
          return (
            <TouchableOpacity
              key={cat.name}
              onPress={() => toggleCategory(cat.name)}
              style={[styles.categoryCard, selected && styles.categoryCardActive]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
            >
              <Feather name={cat.icon as any} size={15} color={selected ? colors.primary : colors.muted} />
              <Text style={[styles.categoryText, selected && styles.categoryTextActive]} numberOfLines={1}>
                {cat.name}
              </Text>
              <View style={[styles.checkbox, selected && styles.checkboxActive]}>
                {selected && <Feather name="check" size={13} color="#FFFFFF" />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.divider} />

      {/* Período */}
      <Text style={styles.sectionTitle}>Período</Text>
      <View style={styles.pillsRow}>
        {PERIOD_OPTIONS.map(option => {
          const active = draft.period === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              onPress={() => setPeriod(option.key)}
              style={[styles.pill, active && styles.pillActive]}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{option.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.dateRow}>
        <View style={styles.dateCol}>
          <Text style={styles.dateLabel}>De</Text>
          <View style={[styles.dateBox, !range && draft.period === 'custom' && styles.dateBoxError]}>
            <TextInput
              value={draft.customFrom}
              onChangeText={text => setDraft(prev => ({ ...prev, period: 'custom', customFrom: formatDateInput(text) }))}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              maxLength={10}
              style={styles.dateInput}
            />
            <Feather name="calendar" size={16} color={colors.primary} />
          </View>
        </View>
        <View style={styles.dateCol}>
          <Text style={styles.dateLabel}>Até</Text>
          <View style={[styles.dateBox, !range && draft.period === 'custom' && styles.dateBoxError]}>
            <TextInput
              value={draft.customTo}
              onChangeText={text => setDraft(prev => ({ ...prev, period: 'custom', customTo: formatDateInput(text) }))}
              placeholder="dd/mm/aaaa"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              maxLength={10}
              style={styles.dateInput}
            />
            <Feather name="calendar" size={16} color={colors.primary} />
          </View>
        </View>
      </View>
      {!range && <Text style={styles.errorText}>Informe datas válidas, com “De” antes de “Até”.</Text>}

      <View style={styles.resultSpacing}>
        <FilterResultCard
          count={results.length}
          summary={getFilterSummaryLine(draft.type, totals, mask)}
          description={describeFilters(draft)}
        />
      </View>

      <TouchableOpacity
        onPress={handleApply}
        disabled={!range}
        style={[styles.applyButton, !range && styles.applyButtonDisabled]}
      >
        <Feather name="check" size={17} color="#FFFFFF" />
        <Text style={styles.applyText}>Aplicar filtros</Text>
      </TouchableOpacity>
      <Text style={styles.footnote}>Os filtros não alteram seu saldo ou orçamento.</Text>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center'
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  topLabel: {
    color: colors.muted,
    fontSize: 12,
    fontFamily: fonts.regular
  },
  link: {
    color: colors.primaryText,
    fontSize: 12.5,
    fontFamily: fonts.semibold
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontFamily: fonts.bold,
    marginBottom: 12
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 18
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  pill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  pillText: {
    fontSize: 12.5,
    fontFamily: fonts.bold,
    color: colors.textSecondary
  },
  pillTextActive: {
    color: '#FFFFFF'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  categoryCard: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 15,
    marginBottom: 10
  },
  categoryCardActive: {
    backgroundColor: colors.softPurple,
    borderColor: colors.primary
  },
  categoryText: {
    flex: 1,
    marginLeft: 8,
    color: colors.textSecondary,
    fontSize: 12.5,
    fontFamily: fonts.regular
  },
  categoryTextActive: {
    color: colors.primaryText,
    fontFamily: fonts.semibold
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  dateRow: {
    flexDirection: 'row',
    marginTop: 8
  },
  dateCol: {
    flex: 1,
    marginRight: 10
  },
  dateLabel: {
    color: colors.textSecondary,
    fontSize: 12.5,
    fontFamily: fonts.regular,
    marginBottom: 6
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14
  },
  dateBoxError: {
    borderColor: colors.expense
  },
  dateInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 13.5,
    fontFamily: fonts.regular
  },
  errorText: {
    color: colors.expense,
    fontSize: 12,
    marginTop: 8,
    fontFamily: fonts.regular
  },
  resultSpacing: {
    marginTop: 18
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 16,
    height: 52
  },
  applyButtonDisabled: {
    opacity: 0.5
  },
  applyText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: fonts.bold,
    marginLeft: 8
  },
  footnote: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 14,
    fontFamily: fonts.regular
  }
});
