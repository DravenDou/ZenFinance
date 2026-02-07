import { motion } from 'framer-motion';
import LucideIcon from '@/components/ui/LucideIcon';
import type { CategorySpending, Currency } from '@/types/database';
import { formatCurrency } from '@/lib/format';

interface SpendingChartProps {
  data: CategorySpending[];
  currency: Currency;
}

export default function SpendingChart({ data, currency }: SpendingChartProps) {
  const chartData = data
    .filter(d => d.spent > 0 || (d.monthly_budget && d.monthly_budget > 0))
    .slice(0, 6)
    .map(d => {
      const spent = Number(d.spent);
      const budget = d.monthly_budget ? Number(d.monthly_budget) : 0;
      const percentage = budget > 0 ? Math.min((spent / budget) * 100, 150) : 0;
      const overBudget = budget > 0 && spent > budget;
      return {
        id: d.category_id,
        name: d.category_name,
        icon: d.category_icon,
        spent,
        budget,
        color: d.category_color,
        percentage,
        overBudget,
        remaining: budget > 0 ? budget - spent : 0,
      };
    })
    .sort((a, b) => b.percentage - a.percentage);

  if (chartData.length === 0) {
    return (
      <div className="card p-7">
        <h3 className="text-base font-semibold text-white mb-4">Gastos vs Presupuesto</h3>
        <div className="flex items-center justify-center h-48 text-white/30 text-sm">
          Sin datos para este mes
        </div>
      </div>
    );
  }

  const totalBudget = chartData.reduce((sum, d) => sum + d.budget, 0);
  const totalSpent = chartData.reduce((sum, d) => sum + d.spent, 0);
  const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="card p-7">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold text-white mb-1">Gastos vs Presupuesto</h3>
          <p className="text-[13px] text-white/30">Progreso mensual por categoria</p>
        </div>
        <div className="text-right">
          <div className="text-[22px] font-semibold text-white">
            {Math.round(overallPercentage)}%
          </div>
          <div className="text-[11px] text-white/40">del presupuesto total</div>
        </div>
      </div>

      <div className="mb-6">
        <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${overallPercentage > 100 ? 'bg-gradient-to-r from-[#FF4D6A] to-[#FF6B7A]' : 'bg-gradient-to-r from-[#00FFaa] to-[#00E699]'}`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(overallPercentage, 100)}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between mt-2 text-[11px] text-white/40">
          <span>Gastado: {formatCurrency(totalSpent, currency)}</span>
          <span>Presupuesto: {formatCurrency(totalBudget, currency)}</span>
        </div>
      </div>

      <div className="space-y-4">
        {chartData.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group"
          >
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${item.color}15` }}
              >
                <LucideIcon name={item.icon} size={16} style={{ color: item.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-white/80 truncate">
                    {item.name}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.budget > 0 && (
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        item.overBudget
                          ? 'bg-[#FF4D6A]/10 text-[#FF4D6A]'
                          : item.percentage >= 80
                            ? 'bg-[#FFB800]/10 text-[#FFB800]'
                            : 'bg-[#00FFaa]/10 text-[#00FFaa]'
                      }`}>
                        {Math.round(item.percentage)}%
                      </span>
                    )}
                    <span className="text-[12px] text-white/50">
                      {formatCurrency(item.spent, currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="ml-11">
              <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: item.overBudget ? '#FF4D6A' : item.percentage >= 80 ? '#FFB800' : item.color,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: item.budget > 0 ? `${Math.min(item.percentage, 100)}%` : '100%' }}
                  transition={{ duration: 0.6, delay: index * 0.05 + 0.2, ease: "easeOut" }}
                />
              </div>
              {item.budget > 0 && (
                <div className="flex justify-between mt-1.5 text-[10px] text-white/30">
                  <span>{item.overBudget ? `Excedido: ${formatCurrency(Math.abs(item.remaining), currency)}` : `Disponible: ${formatCurrency(item.remaining, currency)}`}</span>
                  <span>de {formatCurrency(item.budget, currency)}</span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {chartData.some(d => d.overBudget) && (
        <div className="mt-5 pt-4 border-t border-white/[0.04]">
          <div className="flex items-center gap-2 text-[11px] text-[#FF4D6A]">
            <div className="w-2 h-2 rounded-full bg-[#FF4D6A] animate-pulse" />
            <span>Algunas categorias han excedido su presupuesto</span>
          </div>
        </div>
      )}
    </div>
  );
}
