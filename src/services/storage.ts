import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../types/Transaction';
import { User } from '../types/User';
import { DEFAULT_CATEGORY_BUDGETS } from '../utils/categories';

const TRANSACTIONS_KEY = '@cade-meu-dinheiro/transactions';
const BUDGETS_KEY = '@cade-meu-dinheiro/budgets';
const MONTHLY_LIMIT_KEY = '@cade-meu-dinheiro/monthly-limit';
const AUTH_TOKEN_KEY = '@cade-meu-dinheiro/auth-token';
const AUTH_USER_KEY = '@cade-meu-dinheiro/auth-user';

export async function loadAuthSession(): Promise<{ token: string | null; user: User | null }> {
  try {
    const [token, rawUser] = await Promise.all([
      AsyncStorage.getItem(AUTH_TOKEN_KEY),
      AsyncStorage.getItem(AUTH_USER_KEY)
    ]);
    return {
      token,
      user: rawUser ? (JSON.parse(rawUser) as User) : null
    };
  } catch {
    return { token: null, user: null };
  }
}

export async function saveAuthSession(token: string, user: User): Promise<void> {
  await Promise.all([
    AsyncStorage.setItem(AUTH_TOKEN_KEY, token),
    AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  ]);
}

export async function saveStoredUser(user: User): Promise<void> {
  await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

export async function clearAuthSession(): Promise<void> {
  await Promise.all([
    AsyncStorage.removeItem(AUTH_TOKEN_KEY),
    AsyncStorage.removeItem(AUTH_USER_KEY)
  ]);
}

export async function loadTransactions(): Promise<Transaction[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(TRANSACTIONS_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue) as Transaction[];
    }
    return [];
  } catch {
    return [];
  }
}

export async function saveTransactions(transactions: Transaction[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch {}
}

export async function loadCategoryBudgets(): Promise<Record<string, number>> {
  try {
    const jsonValue = await AsyncStorage.getItem(BUDGETS_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue) as Record<string, number>;
    }
    return DEFAULT_CATEGORY_BUDGETS;
  } catch {
    return DEFAULT_CATEGORY_BUDGETS;
  }
}

export async function saveCategoryBudgets(budgets: Record<string, number>): Promise<void> {
  try {
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  } catch {}
}

export async function loadMonthlyLimit(): Promise<number | null> {
  try {
    const value = await AsyncStorage.getItem(MONTHLY_LIMIT_KEY);
    if (value !== null) {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveMonthlyLimit(limit: number): Promise<void> {
  try {
    await AsyncStorage.setItem(MONTHLY_LIMIT_KEY, String(limit));
  } catch {}
}
