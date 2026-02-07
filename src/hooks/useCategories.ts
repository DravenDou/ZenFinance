import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Category, CategoryType } from '@/types/database';

export interface CategoryFormData {
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  monthly_budget: number | null;
}

export function useCategories() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', user.id)
      .order('name', { ascending: true });
    setCategories(data || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const expenseCategories = categories.filter(c => c.type === 'expense');
  const incomeCategories = categories.filter(c => c.type === 'income');

  const createCategory = async (data: CategoryFormData) => {
    if (!user) return { error: 'No autenticado' };
    const { error } = await supabase.from('categories').insert({
      user_id: user.id,
      ...data,
    });
    if (error) return { error: error.message };
    await fetchCategories();
    return { error: null };
  };

  const updateCategory = async (id: string, data: Partial<CategoryFormData>) => {
    const { error } = await supabase.from('categories').update(data).eq('id', id);
    if (error) return { error: error.message };
    await fetchCategories();
    return { error: null };
  };

  const deleteCategory = async (id: string) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) return { error: error.message };
    await fetchCategories();
    return { error: null };
  };

  return { categories, expenseCategories, incomeCategories, loading, createCategory, updateCategory, deleteCategory, refresh: fetchCategories };
}
