import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { MonthSelector } from '../components/MonthSelector';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { useFinance } from '../contexts/FinanceContext';
import { Category } from '../types/Category';
import { TransactionType } from '../types/Transaction';
import { ThemeColors } from '../theme/colors';
import { useTheme } from '../contexts/SettingsContext';
import { formatCurrency } from '../utils/currency';
import { getCategoryMeta } from '../utils/categories';
import { isSameMonth } from '../utils/date';
import { fonts } from '../theme/fonts';

const ICON_OPTIONS = ['tag', 'shopping-bag', 'coffee', 'book', 'gift', 'smartphone', 'music', 'tool'];
const COLOR_OPTIONS = ['#6D38E8', '#9B76F2', '#4C9990', '#E4B15B', '#D96B6B', '#1C9B68'];

export function CategoriesScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const {
    categories: allCategories,
    addCategory,
    editCategory,
    removeCategory,
    transactions,
    selectedMonth,
    changeMonth,
    hideValues
  } = useFinance();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<TransactionType>('expense');
  const [catIcon, setCatIcon] = useState('tag');
  const [catColor, setCatColor] = useState('#6D38E8');
  const [saving, setSaving] = useState(false);

  const monthExpenses = transactions.filter(
    t => t.type === 'expense' && isSameMonth(t.date, selectedMonth)
  );
  const totalExpenses = monthExpenses.reduce((sum, item) => sum + item.amount, 0);

  const map: Record<string, { total: number; count: number }> = {};
  monthExpenses.forEach(item => {
    if (!map[item.category]) map[item.category] = { total: 0, count: 0 };
    map[item.category].total += item.amount;
    map[item.category].count += 1;
  });

  const categories = Object.entries(map)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([name, info], idx) => {
      const meta = getCategoryMeta(name);
      return {
        name,
        total: info.total,
        count: info.count,
        percent: totalExpenses > 0 ? (info.total / totalExpenses) * 100 : 0,
        average: info.count > 0 ? info.total / info.count : 0,
        color: meta.color || colors.chartPalette[idx % colors.chartPalette.length],
        icon: meta.icon
      };
    });

  const customCategories = allCategories.filter(c => !c.isDefault && c.active);

  const openNewForm = () => {
    setEditingCat(null);
    setCatName('');
    setCatType('expense');
    setCatIcon('tag');
    setCatColor('#6D38E8');
    setFormOpen(!formOpen);
  };

  const startEditCustom = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatType(cat.type);
    setCatIcon(cat.icon);
    setCatColor(cat.color);
    setFormOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!catName.trim()) {
      Alert.alert('Atenção', 'Informe o nome da categoria.');
      return;
    }
    try {
      setSaving(true);
      if (editingCat) {
        await editCategory(editingCat.id, {
          name: catName.trim(),
          type: editingCat.type,
          icon: catIcon,
          color: catColor,
          active: true
        });
      } else {
        await addCategory({
          name: catName.trim(),
          type: catType,
          icon: catIcon,
          color: catColor
        });
      }
      setFormOpen(false);
      setEditingCat(null);
      setCatName('');
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível salvar a categoria.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = (cat: Category) => {
    Alert.alert('Remover categoria', `Deseja remover a categoria "${cat.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeCategory(cat.id);
          } catch (err: any) {
            Alert.alert('Erro', err?.message || 'Não foi possível remover a categoria.');
          }
        }
      }
    ]);
  };

  const mask = (v: number) => (hideValues ? 'R$ •••' : formatCurrency(v));

  return (
    <Screen
      title="Categorias"
      subtitle="Entenda o que pesa no seu mês."
      onBack={() => navigation.goBack()}
      rightAction={
        <TouchableOpacity onPress={openNewForm} style={styles.plusButton}>
          <Feather name={formOpen ? 'x' : 'plus'} size={18} color={colors.primary} />
        </TouchableOpacity>
      }
    >
      {formOpen && (
        <Card title={editingCat ? 'Editar categoria personalizada' : 'Nova categoria'}>
          {!editingCat && (
            <View style={styles.typeToggleRow}>
              <TouchableOpacity
                onPress={() => setCatType('expense')}
                style={[styles.typeBtn, catType === 'expense' && styles.typeBtnActive]}
              >
                <Text style={[styles.typeBtnText, catType === 'expense' && styles.typeBtnTextActive]}>
                  Despesa
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCatType('income')}
                style={[styles.typeBtn, catType === 'income' && styles.typeBtnActive]}
              >
                <Text style={[styles.typeBtnText, catType === 'income' && styles.typeBtnTextActive]}>
                  Receita
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <TextInput
            value={catName}
            onChangeText={setCatName}
            placeholder="Nome da categoria"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />

          <View style={styles.optionsRow}>
            {ICON_OPTIONS.map(ic => (
              <TouchableOpacity
                key={ic}
                onPress={() => setCatIcon(ic)}
                style={[styles.iconOption, catIcon === ic && styles.iconOptionActive]}
              >
                <Feather name={ic as any} size={15} color={catIcon === ic ? colors.primary : colors.muted} />
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.optionsRow}>
            {COLOR_OPTIONS.map(hex => (
              <TouchableOpacity
                key={hex}
                onPress={() => setCatColor(hex)}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: hex },
                  catColor === hex && styles.colorSwatchActive
                ]}
              />
            ))}
          </View>

          <PrimaryButton
            title={saving ? 'Salvando...' : editingCat ? 'Salvar alterações' : 'Criar categoria'}
            icon="check"
            disabled={saving}
            onPress={handleSaveCategory}
          />
        </Card>
      )}

      <MonthSelector month={selectedMonth} onPrev={() => changeMonth(-1)} onNext={() => changeMonth(1)} />

      <Card title="Despesas por categoria">
        <Text style={styles.totalAmount}>{mask(totalExpenses)}</Text>
        <View style={styles.chartFooter}>
          <Text style={styles.footerMuted}>
            {monthExpenses.length} {monthExpenses.length === 1 ? 'despesa registrada' : 'despesas registradas'}
          </Text>
          <Text style={styles.footerPurple}>
            {categories.length} {categories.length === 1 ? 'categoria' : 'categorias'}
          </Text>
        </View>

        {categories.length > 0 && (
          <View style={styles.stackedBar}>
            {categories.map(cat => (
              <View
                key={cat.name}
                style={[styles.stackedSegment, { flex: Math.max(cat.percent, 4), backgroundColor: cat.color }]}
              />
            ))}
          </View>
        )}
      </Card>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Seus gastos</Text>
        <Text style={styles.sortLabel}>Maior valor ↓</Text>
      </View>

      {categories.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Nenhuma despesa registrada neste mês.</Text>
        </Card>
      ) : (
        categories.map(cat => {
          const isSelected = selectedCategory === cat.name;
          return (
            <TouchableOpacity
              key={cat.name}
              onPress={() => setSelectedCategory(isSelected ? null : cat.name)}
              style={[styles.catCard, isSelected && styles.catCardSelected]}
            >
              <View style={styles.catTopRow}>
                <View style={styles.catLeft}>
                  <View style={[styles.catIconBox, isSelected && styles.catIconBoxSelected]}>
                    <Feather name={cat.icon as any} size={16} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.catName}>{cat.name}</Text>
                    <View style={styles.catMetaRow}>
                      <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                      <Text style={styles.catMeta}>
                        {cat.count} {cat.count === 1 ? 'lançamento' : 'lançamentos'} • {cat.percent.toFixed(1).replace('.', ',')}%
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.catRight}>
                  <Text style={styles.catTotal}>{mask(cat.total)}</Text>
                  <Feather name="chevron-right" size={14} color={colors.muted} />
                </View>
              </View>

              {isSelected && (
                <View style={styles.catExpandedFooter}>
                  <Text style={styles.expandedPurple}>Em destaque</Text>
                  <Text style={styles.expandedAvg}>Média de {mask(cat.average)}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })
      )}

      {customCategories.length > 0 && (
        <View style={styles.customSection}>
          <Text style={styles.sectionTitle}>Suas categorias personalizadas</Text>
          {customCategories.map(cat => (
            <View key={cat.id} style={styles.customRow}>
              <View style={styles.catLeft}>
                <View style={[styles.catIconBox, { backgroundColor: colors.softPurple }]}>
                  <Feather name={cat.icon as any} size={15} color={cat.color} />
                </View>
                <View>
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catMeta}>{cat.type === 'income' ? 'Receita' : 'Despesa'}</Text>
                </View>
              </View>
              <View style={styles.customActions}>
                <TouchableOpacity onPress={() => startEditCustom(cat)} style={styles.iconActionBtn}>
                  <Feather name="edit-2" size={15} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteCustom(cat)} style={styles.iconActionBtn}>
                  <Feather name="trash-2" size={15} color={colors.expense} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  plusButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center'
  },
  typeToggleRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    padding: 3,
    marginBottom: 10
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center'
  },
  typeBtnActive: {
    backgroundColor: colors.primary
  },
  typeBtnText: {
    fontSize: 12.5,
    fontFamily: fonts.bold,
    color: colors.muted
  },
  typeBtnTextActive: {
    color: '#FFFFFF'
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    marginBottom: 10
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8
  },
  iconOption: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
    marginBottom: 6
  },
  iconOptionActive: {
    backgroundColor: colors.softPurple,
    borderWidth: 1.5,
    borderColor: colors.primary
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 10,
    marginBottom: 4
  },
  colorSwatchActive: {
    borderWidth: 2.5,
    borderColor: colors.text
  },
  totalAmount: {
    fontSize: 26,
    fontFamily: fonts.regular,
    color: colors.text,
    marginBottom: 10
  },
  chartFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  footerMuted: {
    fontSize: 12,
    color: colors.muted,
    fontFamily: fonts.regular
  },
  footerPurple: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colors.primary
  },
  stackedBar: {
    height: 9,
    borderRadius: 5,
    overflow: 'hidden',
    flexDirection: 'row'
  },
  stackedSegment: {
    height: 9,
    borderRadius: 3,
    marginRight: 2
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: fonts.bold,
    color: colors.text
  },
  sortLabel: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colors.primary
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 22
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.regular
  },
  catCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10
  },
  catCardSelected: {
    backgroundColor: colors.softPurpleLight,
    borderColor: colors.primary,
    borderWidth: 1.5
  },
  catTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11
  },
  catIconBoxSelected: {
    backgroundColor: colors.surface
  },
  catName: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.text
  },
  catMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2
  },
  catDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5
  },
  catMeta: {
    fontSize: 11.5,
    color: colors.muted,
    fontFamily: fonts.regular
  },
  catRight: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  catTotal: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.text,
    marginRight: 5
  },
  catExpandedFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.softPurpleBorder
  },
  expandedPurple: {
    fontSize: 11.5,
    fontFamily: fonts.bold,
    color: colors.primary
  },
  expandedAvg: {
    fontSize: 11.5,
    fontFamily: fonts.regular,
    color: colors.primaryText
  },
  customSection: {
    marginTop: 12
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 8
  },
  customActions: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconActionBtn: {
    padding: 8,
    marginLeft: 4
  }
});
