import { TransactionType } from './Transaction';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  active: boolean;
  isDefault: boolean;
}
