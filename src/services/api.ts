import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { Category } from '../types/Category';
import { AppNotification, BackendNotificationType } from '../types/Notification';
import { Transaction, TransactionType } from '../types/Transaction';
import { User } from '../types/User';

function resolveBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) {
    const host = String(hostUri).split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:8080/api`;
    }
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8080/api';
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:8080/api`;
  }
  return 'http://localhost:8080/api';
}

export const API_BASE_URL = resolveBaseUrl();

let currentToken: string | null = null;

export function setApiToken(token: string | null): void {
  currentToken = token;
}

export function getApiToken(): string | null {
  return currentToken;
}

interface BackendUsuario {
  id: number;
  nome: string;
  email: string;
  ocultarValores: boolean;
}

interface BackendAuthResponse {
  token: string;
  usuario: BackendUsuario;
}

interface BackendCategoria {
  id: number;
  usuarioId: number | null;
  nome: string;
  tipo: 'despesa' | 'receita';
  icone: string;
  cor: string;
  ativa: boolean;
  padrao: boolean;
}

interface BackendTransacao {
  id: number;
  usuarioId: number;
  categoriaId: number;
  categoriaNome: string;
  categoriaIcone: string;
  categoriaCor: string;
  tipo: 'despesa' | 'receita';
  valor: number;
  descricao: string;
  dataTransacao: string;
}

export interface BackendOrcamentoCategoriaItem {
  id: number;
  categoriaId: number;
  categoria: string;
  icone: string;
  cor: string;
  limite: number;
  gasto: number;
  restante: number;
  percentual: number;
  status: string;
}

export interface BackendOrcamentoMensal {
  id: number;
  ano: number;
  mes: number;
  limiteGeralCustomizado: number | null;
  limiteEfetivo: number;
  gasto: number;
  restante: number;
  percentual: number;
  categorias: BackendOrcamentoCategoriaItem[];
}

interface BackendNotificacao {
  id: number;
  usuarioId: number;
  chave: string;
  tipo: BackendNotificationType;
  titulo: string;
  mensagem: string;
  categoriaId: number | null;
  categoriaNome: string | null;
  transacaoId: number | null;
  lida: boolean;
  criadaEm: string;
}

export interface ResumoMensalReport {
  usuarioId: number;
  ano: number;
  mes: number;
  receitas: number;
  despesas: number;
  saldo: number;
  qtdLancamentos: number;
}

export interface GastoCategoriaReport {
  categoriaId: number;
  categoria: string;
  icone: string;
  cor: string;
  total: number;
  qtd: number;
  media: number;
  percentual: number;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };

  if (currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error(`Tempo esgotado ao conectar em ${API_BASE_URL}. Verifique se o backend e o Wi-Fi estão na mesma rede.`);
    }
    throw new Error(`Sem conexão com o servidor (${API_BASE_URL}).`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const rawText = await response.text();
  const payload = rawText ? JSON.parse(rawText) : null;

  if (!response.ok) {
    const message = payload?.message || payload?.error || 'Falha na comunicação com o servidor.';
    throw new Error(message);
  }

  return payload as T;
}

function mapUser(u: BackendUsuario): User {
  return {
    id: u.id,
    name: u.nome,
    email: u.email,
    hideValues: Boolean(u.ocultarValores)
  };
}

function toBackendType(type: TransactionType): 'despesa' | 'receita' {
  return type === 'income' ? 'receita' : 'despesa';
}

function toFrontendType(tipo: 'despesa' | 'receita'): TransactionType {
  return tipo === 'receita' ? 'income' : 'expense';
}

function mapCategory(c: BackendCategoria): Category {
  return {
    id: String(c.id),
    name: c.nome,
    type: toFrontendType(c.tipo),
    icon: c.icone,
    color: c.cor,
    active: Boolean(c.ativa),
    isDefault: Boolean(c.padrao)
  };
}

function mapTransaction(t: BackendTransacao): Transaction {
  return {
    id: String(t.id),
    categoryId: t.categoriaId,
    description: t.descricao,
    amount: Number(t.valor),
    type: toFrontendType(t.tipo),
    category: t.categoriaNome,
    categoryIcon: t.categoriaIcone,
    categoryColor: t.categoriaCor,
    date: t.dataTransacao
  };
}

function mapNotification(n: BackendNotificacao): AppNotification {
  return {
    id: String(n.id),
    numericId: n.id,
    key: n.chave,
    type: n.tipo,
    title: n.titulo,
    message: n.mensagem,
    categoryId: n.categoriaId,
    categoryName: n.categoriaNome,
    transactionId: n.transacaoId,
    read: Boolean(n.lida),
    createdAt: n.criadaEm
  };
}

export const authApi = {
  async register(name: string, email: string, password: string): Promise<{ token: string; user: User }> {
    const data = await request<BackendAuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nome: name, email, senha: password })
    });
    return { token: data.token, user: mapUser(data.usuario) };
  },

  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const data = await request<BackendAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha: password })
    });
    return { token: data.token, user: mapUser(data.usuario) };
  }
};

export const userApi = {
  async me(): Promise<User> {
    const data = await request<BackendUsuario>('/usuarios/me');
    return mapUser(data);
  },

  async updateMe(payload: { name?: string; email?: string; password?: string; hideValues?: boolean }): Promise<User> {
    const data = await request<BackendUsuario>('/usuarios/me', {
      method: 'PUT',
      body: JSON.stringify({
        nome: payload.name,
        email: payload.email,
        senha: payload.password,
        ocultarValores: payload.hideValues
      })
    });
    return mapUser(data);
  },

  async setHideValues(hideValues: boolean): Promise<User> {
    const data = await request<BackendUsuario>('/usuarios/me/ocultar-valores', {
      method: 'PATCH',
      body: JSON.stringify({ ocultarValores: hideValues })
    });
    return mapUser(data);
  },

  async deleteAccount(id: number): Promise<void> {
    await request<void>(`/usuarios/${id}`, { method: 'DELETE' });
  }
};

export const categoryApi = {
  async list(includeInactive = false): Promise<Category[]> {
    const data = await request<BackendCategoria[]>(`/categorias?incluirInativas=${includeInactive}`);
    return data.map(mapCategory);
  },

  async create(payload: { name: string; type: TransactionType; icon?: string; color?: string }): Promise<Category> {
    const data = await request<BackendCategoria>('/categorias', {
      method: 'POST',
      body: JSON.stringify({
        nome: payload.name,
        tipo: toBackendType(payload.type),
        icone: payload.icon || 'tag',
        cor: payload.color || '#6D38E8',
        ativa: true
      })
    });
    return mapCategory(data);
  },

  async update(
    id: string,
    payload: { name: string; type: TransactionType; icon?: string; color?: string; active?: boolean }
  ): Promise<Category> {
    const data = await request<BackendCategoria>(`/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nome: payload.name,
        tipo: toBackendType(payload.type),
        icone: payload.icon || 'tag',
        cor: payload.color || '#6D38E8',
        ativa: payload.active ?? true
      })
    });
    return mapCategory(data);
  },

  async remove(id: string, permanent = false): Promise<void> {
    await request<void>(`/categorias/${id}?permanente=${permanent}`, {
      method: 'DELETE'
    });
  }
};

export const transactionApi = {
  async list(params?: { year?: number; month?: number; type?: TransactionType; search?: string }): Promise<Transaction[]> {
    const query: string[] = [];
    if (params?.year) query.push(`ano=${params.year}`);
    if (params?.month) query.push(`mes=${params.month}`);
    if (params?.type) query.push(`tipo=${toBackendType(params.type)}`);
    if (params?.search) query.push(`busca=${encodeURIComponent(params.search)}`);
    const suffix = query.length > 0 ? `?${query.join('&')}` : '';
    const data = await request<BackendTransacao[]>(`/transacoes${suffix}`);
    return data.map(mapTransaction);
  },

  async create(payload: Omit<Transaction, 'id'>): Promise<Transaction> {
    const data = await request<BackendTransacao>('/transacoes', {
      method: 'POST',
      body: JSON.stringify({
        categoriaId: payload.categoryId ?? null,
        categoriaNome: payload.category,
        tipo: toBackendType(payload.type),
        valor: payload.amount,
        descricao: payload.description,
        dataTransacao: payload.date
      })
    });
    return mapTransaction(data);
  },

  async update(id: string, payload: Omit<Transaction, 'id'>): Promise<Transaction> {
    const data = await request<BackendTransacao>(`/transacoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        categoriaId: payload.categoryId ?? null,
        categoriaNome: payload.category,
        tipo: toBackendType(payload.type),
        valor: payload.amount,
        descricao: payload.description,
        dataTransacao: payload.date
      })
    });
    return mapTransaction(data);
  },

  async remove(id: string): Promise<void> {
    await request<void>(`/transacoes/${id}`, { method: 'DELETE' });
  }
};

export const budgetApi = {
  async getMonthly(year: number, month: number): Promise<BackendOrcamentoMensal> {
    return request<BackendOrcamentoMensal>(`/orcamentos?ano=${year}&mes=${month}`);
  },

  async updateMonthlyLimit(year: number, month: number, limit: number | null): Promise<BackendOrcamentoMensal> {
    return request<BackendOrcamentoMensal>('/orcamentos/mensal', {
      method: 'PUT',
      body: JSON.stringify({ ano: year, mes: month, limiteGeral: limit })
    });
  },

  async updateCategoryLimit(
    year: number,
    month: number,
    categoryName: string,
    limit: number,
    categoryId?: number
  ): Promise<BackendOrcamentoMensal> {
    return request<BackendOrcamentoMensal>('/orcamentos/categorias', {
      method: 'PUT',
      body: JSON.stringify({
        ano: year,
        mes: month,
        categoriaId: categoryId ?? null,
        categoriaNome: categoryName,
        limite: limit
      })
    });
  },

  async deleteCategoryLimit(itemId: number): Promise<void> {
    await request<void>(`/orcamentos/categorias/${itemId}`, { method: 'DELETE' });
  }
};

export const notificationApi = {
  async list(read?: boolean): Promise<AppNotification[]> {
    const suffix = typeof read === 'boolean' ? `?lida=${read}` : '';
    const data = await request<BackendNotificacao[]>(`/notificacoes${suffix}`);
    return data.map(mapNotification);
  },

  async create(payload: {
    type: BackendNotificationType;
    title: string;
    message: string;
    categoryId?: number;
    transactionId?: number;
  }): Promise<AppNotification> {
    const data = await request<BackendNotificacao>('/notificacoes', {
      method: 'POST',
      body: JSON.stringify({
        tipo: payload.type,
        titulo: payload.title,
        mensagem: payload.message,
        categoriaId: payload.categoryId ?? null,
        transacaoId: payload.transactionId ?? null
      })
    });
    return mapNotification(data);
  },

  async markRead(id: string): Promise<AppNotification> {
    const data = await request<BackendNotificacao>(`/notificacoes/${id}/lida`, {
      method: 'PATCH'
    });
    return mapNotification(data);
  },

  async markBatchRead(ids?: number[]): Promise<void> {
    await request<{ atualizadas: number }>('/notificacoes/marcar-lidas', {
      method: 'PATCH',
      body: JSON.stringify({ ids: ids && ids.length > 0 ? ids : null })
    });
  },

  async remove(id: string): Promise<void> {
    await request<void>(`/notificacoes/${id}`, { method: 'DELETE' });
  }
};

export const reportApi = {
  async monthlySummary(year: number, month: number): Promise<ResumoMensalReport> {
    return request<ResumoMensalReport>(`/relatorios/resumo-mensal?ano=${year}&mes=${month}`);
  },

  async expensesByCategory(year: number, month: number): Promise<GastoCategoriaReport[]> {
    return request<GastoCategoriaReport[]>(`/relatorios/gastos-categoria?ano=${year}&mes=${month}`);
  },

  async budgetStatus(year: number, month: number): Promise<BackendOrcamentoMensal> {
    return request<BackendOrcamentoMensal>(`/relatorios/orcamento-status?ano=${year}&mes=${month}`);
  }
};
