import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { MonthlySummary, CategorySpending, BalanceTrendPoint } from '@/types/database';

export function useDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [categorySpending, setCategorySpending] = useState<CategorySpending[]>([]);
  const [balanceTrend, setBalanceTrend] = useState<BalanceTrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const fetchData = useCallback(async () => {
    if (!user) return;
    const [summaryRes, spendingRes, trendRes] = await Promise.all([
      supabase.rpc('get_monthly_summary', { p_month: month, p_year: year }),
      supabase.rpc('get_category_spending', { p_month: month, p_year: year }),
      supabase.rpc('get_balance_trend', { p_months: 4 }),
    ]);

    if (summaryRes.data && summaryRes.data.length > 0) {
      setSummary(summaryRes.data[0] as MonthlySummary);
    } else {
      setSummary({ total_income: 0, total_expenses: 0, net_balance: 0 });
    }

    setCategorySpending((spendingRes.data as CategorySpending[]) || []);
    setBalanceTrend((trendRes.data as BalanceTrendPoint[]) || []);
    setLoading(false);
  }, [user, month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { summary, categorySpending, balanceTrend, loading, month, year, refresh: fetchData };
}
