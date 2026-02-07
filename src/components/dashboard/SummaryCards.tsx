import { motion } from 'framer-motion';
import { Banknote, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import type { MonthlySummary, Currency } from '@/types/database';

interface SummaryCardsProps {
  totalBalance: number;
  summary: MonthlySummary | null;
  currency: Currency;
}

export default function SummaryCards({ totalBalance, summary, currency }: SummaryCardsProps) {
  const netBalance = summary?.net_balance ?? 0;
  const income = summary?.total_income ?? 0;
  const expenses = summary?.total_expenses ?? 0;

  const savingsRate = income > 0 ? Math.round((netBalance / income) * 100) : 0;
  const expenseRate = income > 0 ? Math.round((expenses / income) * 100) : 0;

  const cards = [
    {
      label: 'Balance Total',
      value: totalBalance,
      icon: Banknote,
      iconBg: 'bg-white/90',
      iconColor: 'text-neutral-700',
      change: savingsRate,
      positive: savingsRate >= 0,
    },
    {
      label: 'Ingresos',
      value: income,
      icon: TrendingUp,
      iconBg: 'bg-[#00FFaa]/10',
      iconColor: 'text-[#00FFaa]',
      change: null,
      positive: true,
    },
    {
      label: 'Gastos',
      value: expenses,
      icon: TrendingDown,
      iconBg: 'bg-[#FF4D6A]/10',
      iconColor: 'text-[#FF4D6A]',
      change: expenseRate > 100 ? expenseRate - 100 : null,
      positive: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className={`stat-card ${i === 0 ? 'md:ring-1 md:ring-white/[0.08] md:bg-gradient-to-br md:from-white/[0.04] md:to-transparent' : ''}`}
        >
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${card.iconBg}`}>
            <card.icon size={20} className={card.iconColor} strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white/40 mb-1">{card.label}</p>
            <div className="flex items-center gap-2.5">
              <p className={`font-semibold text-white ${i === 0 ? 'text-2xl' : 'text-xl'}`}>
                {formatCurrency(card.value, currency)}
              </p>
              {card.change !== null && (
                <span className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full ${
                  card.positive
                    ? 'bg-[#00FFaa]/10 text-[#00FFaa]'
                    : 'bg-[#FF4D6A]/10 text-[#FF4D6A]'
                }`}>
                  {card.positive ? '+' : ''}{card.change}%
                </span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
