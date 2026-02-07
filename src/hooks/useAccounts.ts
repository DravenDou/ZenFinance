import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Account, AccountType } from '@/types/database';

export interface AccountFormData {
  name: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
}

export function useAccounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAccounts = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: true });
    setAccounts(data || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  const totalBalance = accounts.reduce((sum, a) => sum + Number(a.balance), 0);

  const createAccount = async (data: AccountFormData) => {
    if (!user) return { error: 'No autenticado' };
    const { error } = await supabase.from('accounts').insert({
      user_id: user.id,
      name: data.name,
      type: data.type,
      balance: data.balance,
      color: data.color,
      icon: data.icon,
    });
    if (error) return { error: error.message };
    await fetchAccounts();
    return { error: null };
  };

  const updateAccount = async (id: string, data: Partial<AccountFormData>) => {
    const { error } = await supabase.from('accounts').update(data).eq('id', id);
    if (error) return { error: error.message };
    await fetchAccounts();
    return { error: null };
  };

  const deleteAccount = async (id: string) => {
    const { error } = await supabase.from('accounts').update({ is_active: false }).eq('id', id);
    if (error) return { error: error.message };
    await fetchAccounts();
    return { error: null };
  };

  return { accounts, loading, totalBalance, createAccount, updateAccount, deleteAccount, refresh: fetchAccounts };
}
