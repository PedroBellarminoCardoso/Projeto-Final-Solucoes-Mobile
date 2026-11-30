import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../types/Transaction';
import { DEFAULT_CATEGORY_BUDGETS } from '../utils/categories';

const TRANSACTIONS_KEY = '@cade-meu-dinheiro/transactions';
const BUDGETS_KEY = '@cade-meu-dinheiro/budgets';
const MONTHLY_LIMIT_KEY = '@cade-meu-dinheiro/monthly-limit';
const DARK_MODE_KEY = '@cade-meu-dinheiro/dark-mode';
const NOTIFICATIONS_ENABLED_KEY = '@cade-meu-dinheiro/notifications-enabled';

export async function loadTransactions(): Promise<Transaction[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(TRANSACTIONS_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue) as Transaction[];
    }
    return [];
  } catch (e) {
    console.log('Erro ao carregar transações:', e);
    return [];
  }
}

export async function saveTransactions(transactions: Transaction[]): Promise<void> {
  try {
    const jsonValue = JSON.stringify(transactions);
    await AsyncStorage.setItem(TRANSACTIONS_KEY, jsonValue);
  } catch (e) {
    console.log('Erro ao salvar transações:', e);
  }
}

export async function loadCategoryBudgets(): Promise<Record<string, number>> {
  try {
    const jsonValue = await AsyncStorage.getItem(BUDGETS_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue) as Record<string, number>;
    }
    return DEFAULT_CATEGORY_BUDGETS;
  } catch (e) {
    console.log('Erro ao carregar limites:', e);
    return DEFAULT_CATEGORY_BUDGETS;
  }
}

export async function saveCategoryBudgets(budgets: Record<string, number>): Promise<void> {
  try {
    const jsonValue = JSON.stringify(budgets);
    await AsyncStorage.setItem(BUDGETS_KEY, jsonValue);
  } catch (e) {
    console.log('Erro ao salvar limites:', e);
  }
}

export async function loadMonthlyLimit(): Promise<number | null> {
  try {
    const value = await AsyncStorage.getItem(MONTHLY_LIMIT_KEY);
    if (value !== null) {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
    return null;
  } catch (e) {
    console.log('Erro ao carregar limite mensal:', e);
    return null;
  }
}

export async function saveMonthlyLimit(limit: number): Promise<void> {
  try {
    await AsyncStorage.setItem(MONTHLY_LIMIT_KEY, String(limit));
  } catch (e) {
    console.log('Erro ao salvar limite mensal:', e);
  }
}

export async function loadDarkMode(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(DARK_MODE_KEY);
    return value === 'true';
  } catch (e) {
    console.log('Erro ao carregar modo escuro:', e);
    return false;
  }
}

export async function saveDarkMode(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(DARK_MODE_KEY, String(enabled));
  } catch (e) {
    console.log('Erro ao salvar modo escuro:', e);
  }
}

export async function loadNotificationsEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
    // Por padrão as notificações ficam ativadas.
    return value === null ? true : value === 'true';
  } catch (e) {
    console.log('Erro ao carregar preferência de notificações:', e);
    return true;
  }
}

export async function saveNotificationsEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, String(enabled));
  } catch (e) {
    console.log('Erro ao salvar preferência de notificações:', e);
  }
}
