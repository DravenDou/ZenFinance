export type Currency = 'USD' | 'EUR' | 'BOB';

export type AccountType = 'cash' | 'bank' | 'savings' | 'credit_card';

export type CategoryType = 'expense' | 'income';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  currency: Currency;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  monthly_budget: number | null;
  is_default: boolean;
  created_at: string;
}

export type RecurrenceType = 'weekly' | 'monthly';

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  category_id: string;
  amount: number;
  description: string;
  transaction_date: string;
  is_recurring: boolean;
  recurrence_type: RecurrenceType | null;
  next_due_date: string | null;
  parent_recurring_id: string | null;
  created_at: string;
}

export interface TransactionWithRelations extends Transaction {
  accounts: Pick<Account, 'name' | 'type' | 'color' | 'icon'>;
  categories: Pick<Category, 'name' | 'icon' | 'color' | 'type'>;
}

export interface MonthlySummary {
  total_income: number;
  total_expenses: number;
  net_balance: number;
}

export interface CategorySpending {
  category_id: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  spent: number;
  monthly_budget: number | null;
}

export interface BalanceTrendPoint {
  month_label: string;
  month_date: string;
  income: number;
  expenses: number;
  net: number;
  cumulative_balance: number;
}
