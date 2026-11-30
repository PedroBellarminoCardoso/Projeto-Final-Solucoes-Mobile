import { Transaction } from '../types/Transaction';
import { CategoryMeta, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './categories';
import { getMonthLongName, parseSlashDateToIso } from './date';

export type FilterTypeValue = 'all' | 'income' | 'expense';
export type FilterPeriod = 'thisMonth' | 'lastMonth' | 'custom';

export interface TransactionFilters {
  type: FilterTypeValue;
  categories: string[];
  period: FilterPeriod;
  customFrom: string; // dd/mm/aaaa
  customTo: string; // dd/mm/aaaa
}

export interface DateRange {
  from: string; // aaaa-mm-dd
  to: string; // aaaa-mm-dd
}

const pad = (n: number) => String(n).padStart(2, '0');

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toSlashDate(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

// Máscara de digitação: 01102026 -> 01/10/2026
export function formatDateInput(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function presetRange(period: 'thisMonth' | 'lastMonth', now: Date): { from: Date; to: Date } {
  if (period === 'thisMonth') {
    return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
  }
  return {
    from: new Date(now.getFullYear(), now.getMonth() - 1, 1),
    to: new Date(now.getFullYear(), now.getMonth(), 0)
  };
}

// Preenche os campos De/Até com as datas do período escolhido.
export function getPresetDates(period: 'thisMonth' | 'lastMonth', now: Date = new Date()) {
  const { from, to } = presetRange(period, now);
  return { customFrom: toSlashDate(from), customTo: toSlashDate(to) };
}

export function getDefaultFilters(now: Date = new Date()): TransactionFilters {
  return {
    type: 'all',
    categories: [],
    period: 'thisMonth',
    ...getPresetDates('thisMonth', now)
  };
}

export function isDefaultFilters(filters: TransactionFilters): boolean {
  return filters.type === 'all' && filters.categories.length === 0 && filters.period === 'thisMonth';
}

// Retorna null quando as datas personalizadas são inválidas.
export function getPeriodRange(filters: TransactionFilters, now: Date = new Date()): DateRange | null {
  if (filters.period === 'custom') {
    const from = parseSlashDateToIso(filters.customFrom);
    const to = parseSlashDateToIso(filters.customTo);
    if (!from || !to || from > to) return null;
    return { from, to };
  }
  const { from, to } = presetRange(filters.period, now);
  return { from: toIsoDate(from), to: toIsoDate(to) };
}

export function applyTransactionFilters(
  transactions: Transaction[],
  filters: TransactionFilters,
  now: Date = new Date()
): Transaction[] {
  const range = getPeriodRange(filters, now);
  return transactions.filter(item => {
    if (filters.type !== 'all' && item.type !== filters.type) return false;
    if (filters.categories.length > 0 && !filters.categories.includes(item.category)) return false;
    if (range && (item.date < range.from || item.date > range.to)) return false;
    return true;
  });
}

export function getCategoryOptions(type: FilterTypeValue): CategoryMeta[] {
  const source =
    type === 'expense'
      ? EXPENSE_CATEGORIES
      : type === 'income'
        ? INCOME_CATEGORIES
        : [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  const seen = new Set<string>();
  return source.filter(cat => {
    if (seen.has(cat.name)) return false;
    seen.add(cat.name);
    return true;
  });
}

function formatRangeText(range: DateRange | null): string {
  if (!range) return 'Período inválido';
  const [fy, fm, fd] = range.from.split('-');
  const [ty, tm, td] = range.to.split('-');
  if (range.from === range.to) {
    return `${fd} de ${getMonthLongName(new Date(Number(fy), Number(fm) - 1, 1)).toLowerCase()}`;
  }
  if (fy === ty && fm === tm) {
    return `${fd} a ${td} de ${getMonthLongName(new Date(Number(fy), Number(fm) - 1, 1)).toLowerCase()}`;
  }
  return `${fd}/${fm}/${fy} a ${td}/${tm}/${ty}`;
}

function formatCategoriesText(categories: string[]): string {
  if (categories.length === 0) return 'Todas as categorias';
  if (categories.length === 1) return categories[0];
  if (categories.length === 2) return `${categories[0]} e ${categories[1]}`;
  return `${categories[0]}, ${categories[1]} e +${categories.length - 2}`;
}

export function describeFilters(filters: TransactionFilters, now: Date = new Date()): string {
  return `${formatCategoriesText(filters.categories)} • ${formatRangeText(getPeriodRange(filters, now))}`;
}

export function getFilterSummaryLine(
  type: FilterTypeValue,
  totals: { income: number; expenses: number },
  format: (value: number) => string
): string {
  if (type === 'expense') return `Despesas selecionadas: ${format(totals.expenses)}`;
  if (type === 'income') return `Receitas selecionadas: ${format(totals.income)}`;
  return `Receitas ${format(totals.income)} • Despesas ${format(totals.expenses)}`;
}
