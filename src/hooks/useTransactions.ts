import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { TransactionWithRelations, RecurrenceType } from '@/types/database';

export interface TransactionFilters {
  dateFrom?: string;
  dateTo?: string;
  categoryId?: string;
  accountId?: string;
  type?: 'income' | 'expense' | 'all';
  search?: string;
}

export interface TransactionFormData {
  account_id: string;
  category_id: string;
  amount: number;
  description: string;
  transaction_date: string;
  type: 'income' | 'expense';
  is_recurring?: boolean;
  recurrence_type?: RecurrenceType;
}

function calculateNextDueDate(fromDate: string, type: RecurrenceType): string {
  const date = new Date(fromDate);
  if (type === 'weekly') {
    date.setDate(date.getDate() + 7);
  } else {
    date.setMonth(date.getMonth() + 1);
  }
  return date.toISOString().split('T')[0];
}

export function useTransactions(filters?: TransactionFilters) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<TransactionWithRelations[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    if (!user) return;
    let query = supabase
      .from('transactions')
      .select('*, accounts(name, type, color, icon), categories(name, icon, color, type)')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filters?.dateFrom) query = query.gte('transaction_date', filters.dateFrom);
    if (filters?.dateTo) query = query.lte('transaction_date', filters.dateTo);
    if (filters?.categoryId) query = query.eq('category_id', filters.categoryId);
    if (filters?.accountId) query = query.eq('account_id', filters.accountId);
    if (filters?.type === 'income') query = query.gt('amount', 0);
    if (filters?.type === 'expense') query = query.lt('amount', 0);
    if (filters?.search) query = query.ilike('description', `%${filters.search}%`);

    const { data } = await query;
    setTransactions((data as TransactionWithRelations[]) || []);
    setLoading(false);
  }, [user, filters?.dateFrom, filters?.dateTo, filters?.categoryId, filters?.accountId, filters?.type, filters?.search]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const generateRecurring = useCallback(async () => {
    if (!user) return 0;
    const { data } = await supabase.rpc('generate_recurring_transactions');
    if (data && data > 0) await fetchTransactions();
    return data || 0;
  }, [user, fetchTransactions]);

  useEffect(() => {
    if (user) generateRecurring();
  }, [user, generateRecurring]);

  const createTransaction = async (formData: TransactionFormData) => {
    if (!user) return { error: 'No autenticado' };
    const amount = formData.type === 'expense' ? -Math.abs(formData.amount) : Math.abs(formData.amount);

    const insertData: Record<string, unknown> = {
      user_id: user.id,
      account_id: formData.account_id,
      category_id: formData.category_id,
      amount,
      description: formData.description,
      transaction_date: formData.transaction_date,
      is_recurring: formData.is_recurring || false,
      recurrence_type: formData.is_recurring ? formData.recurrence_type : null,
      next_due_date: formData.is_recurring && formData.recurrence_type
        ? calculateNextDueDate(formData.transaction_date, formData.recurrence_type)
        : null,
    };

    const { error } = await supabase.from('transactions').insert(insertData);
    if (error) return { error: error.message };
    await fetchTransactions();
    return { error: null };
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return { error: 'No autenticado' };

    const { error } = await supabase
      .from('transactions')
      .update({
        deleted_at: new Date().toISOString(),
        deleted_by: user.id
      })
      .eq('id', id);

    if (error) return { error: error.message };
    await fetchTransactions();
    return { error: null };
  };

  const undoDelete = async (id: string) => {
    const { error } = await supabase
      .from('transactions')
      .update({
        deleted_at: null,
        deleted_by: null
      })
      .eq('id', id);

    if (error) return { error: error.message };
    await fetchTransactions();
    return { error: null };
  };

  return {
    transactions,
    loading,
    createTransaction,
    deleteTransaction,
    undoDelete,
    refresh: fetchTransactions,
    generateRecurring
  };
}
