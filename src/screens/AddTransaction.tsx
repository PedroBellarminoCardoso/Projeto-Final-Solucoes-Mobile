import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { PrimaryButton } from '../components/PrimaryButton';
import { useFinance } from '../contexts/FinanceContext';
import { Transaction, TransactionType } from '../types/Transaction';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../contexts/SettingsContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/categories';
import { formatSlashDate, parseSlashDateToIso } from '../utils/date';
import { fonts } from '../theme/fonts';

interface FormState {
  type: TransactionType;
  amount: string;
  category: string;
  description: string;
  dateInput: string;
}

export function AddTransactionScreen({ navigation, route }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { categories, addTransaction, updateTransaction } = useFinance();
  const editingTx: Transaction | null = route?.params?.transaction || null;
  const routeType: TransactionType = editingTx?.type || route?.params?.initialType || 'expense';

  const expenseCategories = categories.filter(c => c.type === 'expense' && c.active);
  const incomeCategories = categories.filter(c => c.type === 'income' && c.active);

  const defaultCategoryFor = (type: TransactionType) => {
    const list = type === 'income' ? incomeCategories : expenseCategories;
    if (list.length > 0) return list[0].name;
    return type === 'income' ? INCOME_CATEGORIES[0].name : EXPENSE_CATEGORIES[0].name;
  };

  const [formData, setFormData] = useState<FormState>({
    type: routeType,
    amount: editingTx ? String(editingTx.amount).replace('.', ',') : '',
    category: editingTx?.category || defaultCategoryFor(routeType),
    description: editingTx?.description || '',
    dateInput: formatSlashDate(editingTx?.date || new Date().toISOString().slice(0, 10))
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingTx) {
      setFormData({
        type: editingTx.type,
        amount: String(editingTx.amount).replace('.', ','),
        category: editingTx.category,
        description: editingTx.description,
        dateInput: formatSlashDate(editingTx.date)
      });
    } else if (route?.params?.initialType) {
      const nextType: TransactionType = route.params.initialType;
      setFormData({
        type: nextType,
        amount: '',
        category: defaultCategoryFor(nextType),
        description: '',
        dateInput: formatSlashDate(new Date().toISOString().slice(0, 10))
      });
    }
  }, [editingTx?.id, route?.params?.initialType]);

  const handleSwitchType = (nextType: TransactionType) => {
    setFormData({
      ...formData,
      type: nextType,
      category: defaultCategoryFor(nextType)
    });
  };

  const handleSave = async () => {
    const normalized = formData.amount.trim().replace(/\./g, '').replace(',', '.');
    const value = Number(normalized);

    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido maior que zero.');
      return;
    }
    if (!formData.description.trim()) {
      Alert.alert('Atenção', 'Informe uma descrição.');
      return;
    }

    const parsedDate = parseSlashDateToIso(formData.dateInput) || new Date().toISOString().slice(0, 10);
    const chosenCat = categories.find(c => c.name === formData.category && c.type === formData.type);
    const numericCatId = chosenCat && /^\d+$/.test(chosenCat.id) ? Number(chosenCat.id) : undefined;

    try {
      setSaving(true);
      const payload = {
        categoryId: numericCatId,
        description: formData.description.trim(),
        amount: value,
        type: formData.type,
        category: formData.category,
        date: parsedDate
      };

      if (editingTx) {
        await updateTransaction(editingTx.id, payload);
        Alert.alert('Sucesso', 'Movimentação atualizada!');
        navigation.setParams({ transaction: null });
      } else {
        await addTransaction(payload);
        Alert.alert('Sucesso', formData.type === 'expense' ? 'Despesa salva!' : 'Receita salva!');
      }

      setFormData({
        ...formData,
        amount: '',
        description: ''
      });
      navigation.navigate('Extrato');
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível salvar a movimentação.');
    } finally {
      setSaving(false);
    }
  };

  const isExpense = formData.type === 'expense';
  const availableCategories =
    isExpense
      ? expenseCategories.length > 0
        ? expenseCategories
        : EXPENSE_CATEGORIES
      : incomeCategories.length > 0
        ? incomeCategories
        : INCOME_CATEGORIES;

  return (
    <Screen
      title={editingTx ? 'Editar movimentação' : isExpense ? 'Nova despesa' : 'Nova receita'}
      subtitle={isExpense ? 'Anotou, ficou mais fácil cuidar.' : 'Uma entrada a mais, um respiro no mês.'}
      onBack={() => {
        if (editingTx) navigation.setParams({ transaction: null });
        navigation.goBack();
      }}
      rightAction={
        <TouchableOpacity
          onPress={() => {
            if (editingTx) navigation.setParams({ transaction: null });
            navigation.navigate('Início');
          }}
          style={styles.closeButton}
        >
          <Feather name="x" size={18} color={colors.text} />
        </TouchableOpacity>
      }
    >
      <View style={styles.segmentedControl}>
        <TouchableOpacity
          onPress={() => handleSwitchType('expense')}
          style={[styles.segmentBtn, isExpense && styles.segmentBtnActive]}
        >
          <Feather name="arrow-up-right" size={14} color={isExpense ? '#FFFFFF' : colors.muted} />
          <Text style={[styles.segmentText, isExpense && styles.segmentTextActive]}>Despesa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleSwitchType('income')}
          style={[styles.segmentBtn, !isExpense && styles.segmentBtnActive]}
        >
          <Feather name="arrow-down-left" size={14} color={!isExpense ? '#FFFFFF' : colors.muted} />
          <Text style={[styles.segmentText, !isExpense && styles.segmentTextActive]}>Receita</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.amountCard, isExpense ? styles.amountCardExpense : styles.amountCardIncome]}>
        <Text style={[styles.amountPrompt, isExpense ? styles.promptExpense : styles.promptIncome]}>
          {isExpense ? 'Quanto você gastou?' : 'Quanto você recebeu?'}
        </Text>
        <View style={styles.amountInputRow}>
          <Text style={[styles.currencyPrefix, isExpense ? styles.valueExpense : styles.valueIncome]}>R$</Text>
          <TextInput
            value={formData.amount}
            onChangeText={text => setFormData({ ...formData, amount: text })}
            placeholder="0,00"
            placeholderTextColor={isExpense ? '#A88AF2' : '#73BD9E'}
            keyboardType="decimal-pad"
            style={[styles.amountInput, isExpense ? styles.valueExpense : styles.valueIncome]}
          />
        </View>
        <Text style={[styles.amountHint, isExpense ? styles.promptExpense : styles.promptIncome]}>
          Valor em reais
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Categoria</Text>
      <View style={styles.categoryGrid}>
        {availableCategories.map(item => {
          const selected = formData.category === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              onPress={() => setFormData({ ...formData, category: item.name })}
              style={[
                styles.categoryTile,
                !isExpense && styles.categoryTileTwoCol,
                selected && styles.categoryTileSelected
              ]}
            >
              <Feather
                name={item.icon as any}
                size={18}
                color={selected ? colors.primary : colors.muted}
              />
              <Text style={[styles.categoryLabel, selected && styles.categoryLabelSelected]} numberOfLines={1}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Descrição</Text>
      <TextInput
        value={formData.description}
        onChangeText={text => setFormData({ ...formData, description: text })}
        placeholder={isExpense ? 'Ex.: Lanche no intervalo' : 'Ex.: Ajuda para os materiais da faculdade'}
        placeholderTextColor={colors.muted}
        style={styles.input}
      />

      <Text style={styles.sectionLabel}>{isExpense ? 'Data da despesa' : 'Data da receita'}</Text>
      <View style={styles.dateInputBox}>
        <TextInput
          value={formData.dateInput}
          onChangeText={text => setFormData({ ...formData, dateInput: text })}
          placeholder="DD/MM/AAAA"
          placeholderTextColor={colors.muted}
          style={styles.dateInput}
        />
        <Feather name="calendar" size={16} color={colors.primary} />
      </View>

      <View style={styles.draftRow}>
        <Feather name="info" size={13} color={colors.muted} />
        <Text style={styles.draftText}>
          {editingTx ? 'Editando lançamento salvo no banco.' : 'Rascunho • Ainda não incluído no seu saldo.'}
        </Text>
      </View>

      <PrimaryButton
        title={
          saving
            ? 'Salvando...'
            : editingTx
              ? 'Salvar alterações'
              : isExpense
                ? 'Salvar despesa'
                : 'Salvar receita'
        }
        icon="check"
        disabled={saving}
        onPress={handleSave}
      />

      <View style={styles.securityRow}>
        <Feather name="lock" size={11} color={colors.muted} />
        <Text style={styles.securityText}>Suas finanças são pessoais. Cuide dos seus dados.</Text>
      </View>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center'
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: 4,
    marginBottom: 14
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12
  },
  segmentBtnActive: {
    backgroundColor: colors.primary
  },
  segmentText: {
    fontSize: 13.5,
    fontFamily: fonts.bold,
    color: colors.muted,
    marginLeft: 6
  },
  segmentTextActive: {
    color: '#FFFFFF'
  },
  amountCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16
  },
  amountCardExpense: {
    backgroundColor: colors.softPurple
  },
  amountCardIncome: {
    backgroundColor: colors.softGreen
  },
  amountPrompt: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginBottom: 6
  },
  promptExpense: {
    color: colors.primaryText
  },
  promptIncome: {
    color: colors.incomeDark
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'baseline'
  },
  currencyPrefix: {
    fontSize: 18,
    fontFamily: fonts.regular,
    marginRight: 6
  },
  amountInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 26,
    fontFamily: fonts.regular,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    borderRadius: 14,
    backgroundColor: colors.surface
  },
  valueExpense: {
    color: colors.primary
  },
  valueIncome: {
    color: colors.incomeDark
  },
  amountHint: {
    fontSize: 11,
    marginTop: 4,
    fontFamily: fonts.regular
  },
  sectionLabel: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: 8,
    marginTop: 4
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  categoryTile: {
    width: '31.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    marginBottom: 8
  },
  categoryTileTwoCol: {
    width: '48.5%'
  },
  categoryTileSelected: {
    backgroundColor: colors.softPurpleLight,
    borderColor: colors.primary,
    borderWidth: 1.5
  },
  categoryLabel: {
    fontSize: 11.5,
    fontFamily: fonts.bold,
    color: colors.textSecondary,
    marginTop: 6
  },
  categoryLabelSelected: {
    color: colors.primaryText,
    fontFamily: fonts.bold
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.text,
    fontSize: 14,
    marginBottom: 14,
    fontFamily: fonts.regular
  },
  dateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12
  },
  dateInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    fontFamily: fonts.regular
  },
  draftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  draftText: {
    fontSize: 11.5,
    color: colors.muted,
    marginLeft: 6,
    fontFamily: fonts.regular
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12
  },
  securityText: {
    fontSize: 11,
    color: colors.muted,
    marginLeft: 5,
    fontFamily: fonts.regular
  }
});
