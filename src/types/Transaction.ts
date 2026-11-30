export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  categoryId?: number;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  categoryIcon?: string;
  categoryColor?: string;
  date: string;
}
