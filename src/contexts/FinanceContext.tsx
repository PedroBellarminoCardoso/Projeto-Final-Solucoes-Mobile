import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Category } from '../types/Category';
import { AppNotification } from '../types/Notification';
import { Transaction, TransactionType } from '../types/Transaction';
import { User } from '../types/User';
import {
  authApi,
  budgetApi,
  categoryApi,
  notificationApi,
  setApiToken,
  transactionApi,
  userApi
} from '../services/api';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
  saveStoredUser
} from '../services/storage';
import {
  DEFAULT_CATEGORY_BUDGETS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  registerDynamicCategories
} from '../utils/categories';
import { shiftMonth } from '../utils/date';
import { getDefaultFilters, isDefaultFilters, TransactionFilters } from '../utils/filters';

interface FinanceContextValue {
  user: User | null;
  authenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (payload: { name?: string; email?: string; password?: string }) => Promise<void>;
  deleteAccount: () => Promise<void>;
  categories: Category[];
  addCategory: (payload: { name: string; type: TransactionType; icon?: string; color?: string }) => Promise<void>;
  editCategory: (
    id: string,
    payload: { name: string; type: TransactionType; icon?: string; color?: string; active?: boolean }
  ) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
  transactions: Transaction[];
  loading: boolean;
  selectedMonth: Date;
  changeMonth: (delta: number) => void;
  categoryBudgets: Record<string, number>;
  monthlyLimit: number;
  updateCategoryBudget: (category: string, limit: number) => Promise<void>;
  updateMonthlyLimit: (limit: number) => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  notifications: AppNotification[];
  readNotifications: string[];
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (ids?: string[]) => Promise<void>;
  removeNotification: (id: string) => Promise<void>;
  hideValues: boolean;
  toggleHideValues: () => Promise<void>;
  filters: TransactionFilters;
  filtersApplied: boolean;
  applyFilters: (next: TransactionFilters) => void;
  clearFilters: () => void;
  refreshData: () => Promise<void>;
}

const FALLBACK_CATEGORIES: Category[] = [
  ...EXPENSE_CATEGORIES.map((item, idx) => ({
    id: `exp-${idx + 1}`,
    name: item.name,
    type: 'expense' as const,
    icon: item.icon,
    color: item.color,
    active: true,
    isDefault: true
  })),
  ...INCOME_CATEGORIES.map((item, idx) => ({
    id: `inc-${idx + 1}`,
    name: item.name,
    type: 'income' as const,
    icon: item.icon,
    color: item.color,
    active: true,
    isDefault: true
  }))
];

const FinanceContext = createContext<FinanceContextValue | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categoryBudgets, setCategoryBudgets] = useState<Record<string, number>>(DEFAULT_CATEGORY_BUDGETS);
  const [monthlyLimit, setMonthlyLimit] = useState<number>(
    Object.values(DEFAULT_CATEGORY_BUDGETS).reduce((sum, v) => sum + v, 0)
  );
  const [selectedMonth, setSelectedMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [readNotifications, setReadNotifications] = useState<string[]>([]);
  const [hideValues, setHideValues] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>(() => getDefaultFilters());
  const [filtersApplied, setFiltersApplied] = useState(false);

  const applyBudgetResponse = useCallback((budget: Awaited<ReturnType<typeof budgetApi.getMonthly>>) => {
    const map: Record<string, number> = {};
    budget.categorias.forEach(item => {
      map[item.categoria] = Number(item.limite);
    });
    setCategoryBudgets(map);
    setMonthlyLimit(Number(budget.limiteEfetivo));
  }, []);

  const syncNotifications = useCallback(async () => {
    const loadedNotifs = await notificationApi.list();
    setNotifications(loadedNotifs);
    setReadNotifications(loadedNotifs.filter(n => n.read).map(n => n.id));
  }, []);

  const syncBudgetForMonth = useCallback(
    async (monthDate: Date) => {
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth() + 1;
      const budget = await budgetApi.getMonthly(year, month);
      applyBudgetResponse(budget);
    },
    [applyBudgetResponse]
  );

  const refreshData = useCallback(async () => {
    const [loadedCats, loadedTx, loadedNotifs] = await Promise.all([
      categoryApi.list(false),
      transactionApi.list(),
      notificationApi.list()
    ]);
    registerDynamicCategories(loadedCats);
    setCategories(loadedCats.length > 0 ? loadedCats : FALLBACK_CATEGORIES);
    setTransactions(loadedTx);
    setNotifications(loadedNotifs);
    setReadNotifications(loadedNotifs.filter(n => n.read).map(n => n.id));
    await syncBudgetForMonth(selectedMonth);
  }, [selectedMonth, syncBudgetForMonth]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const session = await loadAuthSession();
        if (session.token && session.user) {
          setApiToken(session.token);
          const freshUser = await userApi.me();
          if (!mounted) return;
          setUser(freshUser);
          setHideValues(freshUser.hideValues);
          await saveStoredUser(freshUser);
          const [loadedCats, loadedTx, loadedNotifs] = await Promise.all([
            categoryApi.list(false),
            transactionApi.list(),
            notificationApi.list()
          ]);
          if (!mounted) return;
          registerDynamicCategories(loadedCats);
          setCategories(loadedCats.length > 0 ? loadedCats : FALLBACK_CATEGORIES);
          setTransactions(loadedTx);
          setNotifications(loadedNotifs);
          setReadNotifications(loadedNotifs.filter(n => n.read).map(n => n.id));
          await syncBudgetForMonth(selectedMonth);
        }
      } catch {
        setApiToken(null);
        setUser(null);
        await clearAuthSession();
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    syncBudgetForMonth(selectedMonth).catch(() => {});
  }, [user, selectedMonth, syncBudgetForMonth]);

  const login = async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    setApiToken(result.token);
    setUser(result.user);
    setHideValues(result.user.hideValues);
    await saveAuthSession(result.token, result.user);
    await refreshData();
  };

  const register = async (name: string, email: string, password: string) => {
    const result = await authApi.register(name, email, password);
    setApiToken(result.token);
    setUser(result.user);
    setHideValues(result.user.hideValues);
    await saveAuthSession(result.token, result.user);
    await refreshData();
  };

  const logout = async () => {
    setApiToken(null);
    setUser(null);
    setTransactions([]);
    setNotifications([]);
    setReadNotifications([]);
    setFilters(getDefaultFilters());
    setFiltersApplied(false);
    setCategoryBudgets(DEFAULT_CATEGORY_BUDGETS);
    setMonthlyLimit(Object.values(DEFAULT_CATEGORY_BUDGETS).reduce((sum, v) => sum + v, 0));
    await clearAuthSession();
  };

  const updateProfile = async (payload: { name?: string; email?: string; password?: string }) => {
    const updated = await userApi.updateMe(payload);
    setUser(updated);
    setHideValues(updated.hideValues);
    await saveStoredUser(updated);
  };

  const deleteAccount = async () => {
    if (!user) return;
    await userApi.deleteAccount(user.id);
    await logout();
  };

  const addCategory = async (payload: { name: string; type: TransactionType; icon?: string; color?: string }) => {
    const created = await categoryApi.create(payload);
    const next = [...categories, created];
    registerDynamicCategories(next);
    setCategories(next);
  };

  const editCategory = async (
    id: string,
    payload: { name: string; type: TransactionType; icon?: string; color?: string; active?: boolean }
  ) => {
    const updated = await categoryApi.update(id, payload);
    const next = categories.map(c => (c.id === id ? updated : c)).filter(c => c.active);
    registerDynamicCategories(next);
    setCategories(next);
    const loadedTx = await transactionApi.list();
    setTransactions(loadedTx);
  };

  const removeCategory = async (id: string) => {
    await categoryApi.remove(id, false);
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const addTransaction = async (data: Omit<Transaction, 'id'>) => {
    const created = await transactionApi.create(data);
    setTransactions(prev => [created, ...prev]);
    await Promise.all([syncBudgetForMonth(selectedMonth), syncNotifications()]);
  };

  const updateTransaction = async (id: string, data: Omit<Transaction, 'id'>) => {
    const updated = await transactionApi.update(id, data);
    setTransactions(prev => prev.map(item => (item.id === id ? updated : item)));
    await Promise.all([syncBudgetForMonth(selectedMonth), syncNotifications()]);
  };

  const removeTransaction = async (id: string) => {
    await transactionApi.remove(id);
    setTransactions(prev => prev.filter(item => item.id !== id));
    await Promise.all([syncBudgetForMonth(selectedMonth), syncNotifications()]);
  };

  const updateCategoryBudget = async (category: string, limit: number) => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth() + 1;
    const catObj = categories.find(c => c.name === category && c.type === 'expense');
    const numericCatId = catObj && /^\d+$/.test(catObj.id) ? Number(catObj.id) : undefined;
    const budget = await budgetApi.updateCategoryLimit(year, month, category, limit, numericCatId);
    applyBudgetResponse(budget);
    await syncNotifications();
  };

  const updateMonthlyLimit = async (limit: number) => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth() + 1;
    const budget = await budgetApi.updateMonthlyLimit(year, month, limit);
    applyBudgetResponse(budget);
  };

  const changeMonth = (delta: number) => {
    setSelectedMonth(prev => shiftMonth(prev, delta));
  };

  const markNotificationRead = async (id: string) => {
    setReadNotifications(prev => Array.from(new Set([...prev, id])));
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
    if (/^\d+$/.test(id)) {
      await notificationApi.markRead(id);
    }
  };

  const markAllNotificationsRead = async (ids?: string[]) => {
    const targetIds = ids && ids.length > 0 ? ids : notifications.map(n => n.id);
    setReadNotifications(prev => Array.from(new Set([...prev, ...targetIds])));
    setNotifications(prev =>
      prev.map(n => (targetIds.includes(n.id) ? { ...n, read: true } : n))
    );
    const numericIds = targetIds.filter(id => /^\d+$/.test(id)).map(Number);
    if (numericIds.length > 0 || !ids) {
      await notificationApi.markBatchRead(numericIds.length > 0 ? numericIds : undefined);
    }
  };

  const removeNotification = async (id: string) => {
    if (/^\d+$/.test(id)) {
      await notificationApi.remove(id);
    }
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const toggleHideValues = async () => {
    const next = !hideValues;
    setHideValues(next);
    if (user) {
      try {
        const updated = await userApi.setHideValues(next);
        setUser(updated);
        await saveStoredUser(updated);
      } catch {
        setHideValues(!next);
      }
    }
  };

  const applyFilters = (next: TransactionFilters) => {
    setFilters(next);
    setFiltersApplied(!isDefaultFilters(next));
  };

  const clearFilters = () => {
    setFilters(getDefaultFilters());
    setFiltersApplied(false);
  };

  return (
    <FinanceContext.Provider
      value={{
        user,
        authenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        deleteAccount,
        categories,
        addCategory,
        editCategory,
        removeCategory,
        transactions,
        loading,
        selectedMonth,
        changeMonth,
        categoryBudgets,
        monthlyLimit,
        updateCategoryBudget,
        updateMonthlyLimit,
        addTransaction,
        updateTransaction,
        removeTransaction,
        notifications,
        readNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        removeNotification,
        hideValues,
        toggleHideValues,
        filters,
        filtersApplied,
        applyFilters,
        clearFilters,
        refreshData
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  }
  return context;
}
