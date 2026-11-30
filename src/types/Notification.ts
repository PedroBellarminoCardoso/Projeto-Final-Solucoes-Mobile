export type BackendNotificationType =
  | 'limite_excedido'
  | 'limite_proximo'
  | 'receita_recebida'
  | 'dica';

export interface AppNotification {
  id: string;
  numericId?: number;
  key: string;
  type: BackendNotificationType;
  title: string;
  message: string;
  categoryId?: number | null;
  categoryName?: string | null;
  transactionId?: number | null;
  read: boolean;
  createdAt?: string;
}
