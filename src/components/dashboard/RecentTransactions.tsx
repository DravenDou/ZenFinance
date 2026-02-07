import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Repeat } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/format';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import LucideIcon from '@/components/ui/LucideIcon';
import EmptyState from '@/components/ui/EmptyState';
import type { TransactionWithRelations, Currency } from '@/types/database';

interface RecentTransactionsProps {
  currency: Currency;
}

export default function RecentTransactions({ currency }: RecentTransactionsProps) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<TransactionWithRelations[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('transactions')
      .select('*, accounts(name, type, color, icon), categories(name, icon, color, type)')
      .eq('user_id', user.id)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }) => setTransactions((data as TransactionWithRelations[]) || []));
  }, [user]);

  if (transactions.length === 0) {
    return (
      <div className="card">
        <div className="flex items-center justify-between px-7 pt-7 pb-4">
          <h3 className="text-base font-semibold text-white">Transacciones Recientes</h3>
        </div>
        <EmptyState
          icon={Repeat}
          title="Sin transacciones"
          description="Registra tu primera transaccion para verla aqui."
        />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between px-7 pt-7 pb-3">
        <div>
          <h3 className="text-base font-semibold text-white">Transacciones Recientes</h3>
          <p className="text-[11px] text-white/30 mt-0.5">Ultimos movimientos de tus cuentas</p>
        </div>
        <Link
          to="/transactions"
          className="flex items-center gap-1.5 text-[12px] font-medium text-[#00FFaa] hover:text-[#00E699] transition-colors"
        >
          Ver todas
          <ArrowUpRight size={14} />
        </Link>
      </div>
      <div className="px-3 pb-4">
        {transactions.map(t => {
          const isIncome = t.amount >= 0;
          const dateFormatted = format(new Date(t.transaction_date), "dd MMM", { locale: es });

          return (
            <div
              key={t.id}
              className="flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-white/[0.02] transition-colors group"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: t.categories.color + '12' }}
              >
                <LucideIcon name={t.categories.icon} size={18} style={{ color: t.categories.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-white truncate">
                  {t.description || t.categories.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-white/30">{t.accounts.name}</span>
                  {t.is_recurring && (
                    <>
                      <span className="text-white/10">|</span>
                      <span className="flex items-center gap-1 text-[10px] text-white/25">
                        <Repeat size={10} />
                        Recurrente
                      </span>
                    </>
                  )}
                </div>
              </div>
              <span className="text-[11px] text-white/30 shrink-0">
                {dateFormatted}
              </span>
              <span className={`text-[13px] font-semibold min-w-[90px] text-right ${isIncome ? 'text-[#00FFaa]' : 'text-white'}`}>
                {isIncome ? '+' : ''}{formatCurrency(t.amount, currency)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
