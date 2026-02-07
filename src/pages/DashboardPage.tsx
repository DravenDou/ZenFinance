import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import confetti from 'canvas-confetti';
import { Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAccounts } from '@/hooks/useAccounts';
import { useDashboard } from '@/hooks/useDashboard';
import { useToast } from '@/components/ui/Toast';
import SummaryCards from '@/components/dashboard/SummaryCards';
import SpendingChart from '@/components/dashboard/SpendingChart';
import BalanceTrendChart from '@/components/dashboard/BalanceTrendChart';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import AccountCards from '@/components/dashboard/AccountCards';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import type { Currency } from '@/types/database';

export default function DashboardPage() {
  const { profile } = useAuth();
  const { accounts, totalBalance, loading: accountsLoading } = useAccounts();
  const { summary, categorySpending, balanceTrend, loading: dashLoading } = useDashboard();
  const { toast } = useToast();
  const confettiFired = useRef(false);
  const [currentDate] = useState(new Date());

  const currency = (profile?.currency || 'USD') as Currency;
  const loading = accountsLoading || dashLoading;
  const firstName = profile?.full_name?.split(' ')[0] || 'Usuario';

  useEffect(() => {
    if (loading || confettiFired.current || !summary) return;
    const { total_income, total_expenses } = summary;
    if (total_income > 0) {
      const savingsRate = (total_income - total_expenses) / total_income;
      if (savingsRate > 0.1) {
        confettiFired.current = true;
        toast(`Estas ahorrando el ${Math.round(savingsRate * 100)}% de tus ingresos este mes!`, 'success');
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00FFaa', '#00E699', '#00CC88', '#00B377'],
        });
      }
    }
  }, [loading, summary, toast]);

  return (
    <div className="max-w-6xl mx-auto relative">
      <div className="ambient-glow" />

      <div className="relative z-10">
        <header className="flex items-start justify-between py-6 pb-8">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">
              Hola, {firstName}
            </h1>
            <p className="text-white/40 text-sm">
              Rastrea el progreso de tus finanzas. Casi alcanzas tu meta!
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[13px] text-white/60">
              {format(currentDate, "dd MMM, yyyy", { locale: es })}
            </span>
            <button className="w-9 h-9 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.05] transition-all">
              <Calendar size={16} strokeWidth={1.25} />
            </button>
          </div>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : (
          <SummaryCards totalBalance={totalBalance} summary={summary} currency={currency} />
        )}

        <div className="mt-6">
          <BalanceTrendChart data={balanceTrend} currency={currency} />
        </div>

        <div className="grid lg:grid-cols-3 gap-5 mt-6">
          <div className="lg:col-span-2 space-y-5">
            <RecentTransactions currency={currency} />
            <SpendingChart data={categorySpending} currency={currency} />
          </div>
          <div>
            <AccountCards accounts={accounts} currency={currency} />
          </div>
        </div>
      </div>
    </div>
  );
}
