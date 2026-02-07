import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSavingsGoalInput {
  name: string;
  target_amount: number;
  current_amount?: number;
  deadline: string;
}

export interface UpdateSavingsGoalInput {
  name?: string;
  target_amount?: number;
  current_amount?: number;
  deadline?: string;
}

export function useSavingsGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGoals = async () => {
    if (!user) {
      setGoals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('savings_goals')
        .select('*')
        .eq('user_id', user.id)
        .order('deadline', { ascending: true });

      if (fetchError) throw fetchError;

      setGoals(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading savings goals');
      console.error('Error fetching savings goals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [user]);

  const createGoal = async (input: CreateSavingsGoalInput) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error: createError } = await supabase
        .from('savings_goals')
        .insert({
          user_id: user.id,
          name: input.name,
          target_amount: input.target_amount,
          current_amount: input.current_amount || 0,
          deadline: input.deadline,
        })
        .select()
        .single();

      if (createError) throw createError;

      setGoals((prev) => [...prev, data].sort((a, b) =>
        new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
      ));

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error creating savings goal';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const updateGoal = async (id: string, input: UpdateSavingsGoalInput) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error: updateError } = await supabase
        .from('savings_goals')
        .update(input)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setGoals((prev) =>
        prev.map((goal) => (goal.id === id ? data : goal)).sort((a, b) =>
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        )
      );

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error updating savings goal';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const deleteGoal = async (id: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error: deleteError } = await supabase
        .from('savings_goals')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      setGoals((prev) => prev.filter((goal) => goal.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error deleting savings goal';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const addToGoal = async (id: string, amount: number) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const goal = goals.find((g) => g.id === id);
      if (!goal) throw new Error('Goal not found');

      const newAmount = goal.current_amount + amount;

      return await updateGoal(id, { current_amount: newAmount });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error adding to savings goal';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  return {
    goals,
    loading,
    error,
    createGoal,
    updateGoal,
    deleteGoal,
    addToGoal,
    refreshGoals: fetchGoals,
  };
}
