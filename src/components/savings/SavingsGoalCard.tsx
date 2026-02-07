import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Trash2, Edit2, Plus, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/format';
import type { SavingsGoal } from '@/hooks/useSavingsGoals';
import type { Currency } from '@/types/database';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currency: Currency;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (id: string) => void;
  onAddFunds: (goal: SavingsGoal) => void;
}

export default function SavingsGoalCard({ goal, currency, onEdit, onDelete, onAddFunds }: SavingsGoalCardProps) {
  const [showActions, setShowActions] = useState(false);

  const progress = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
  const remaining = Math.max(goal.target_amount - goal.current_amount, 0);
  const daysRemaining = Math.ceil(
    (new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const isOverdue = daysRemaining < 0;
  const isCompleted = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      className="card p-6 hover:shadow-lg transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-white/[0.04] ${
            isCompleted
              ? 'bg-[#00FFaa]/10 text-[#00FFaa]'
              : 'bg-[#00FFaa]/10 text-[#00FFaa]'
          }`}>
            <Target size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-white">
              {goal.name}
            </h3>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-white/40">
              <Calendar size={12} strokeWidth={1.5} />
              <span>
                {isOverdue && !isCompleted
                  ? `Vencio hace ${Math.abs(daysRemaining)} dias`
                  : isCompleted
                  ? 'Meta alcanzada!'
                  : `${daysRemaining} dias restantes`}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showActions && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1"
            >
              <button
                onClick={() => onAddFunds(goal)}
                className="p-2 text-white/30 hover:text-[#00FFaa] hover:bg-[#00FFaa]/10 rounded-lg transition-all"
                title="Agregar fondos"
              >
                <Plus size={16} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onEdit(goal)}
                className="p-2 text-white/30 hover:text-white/70 hover:bg-white/[0.05] rounded-lg transition-all"
                title="Editar"
              >
                <Edit2 size={16} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onDelete(goal.id)}
                className="p-2 text-white/30 hover:text-[#FF4D6A] hover:bg-[#FF4D6A]/10 rounded-lg transition-all"
                title="Eliminar"
              >
                <Trash2 size={16} strokeWidth={1.5} />
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-baseline">
          <span className="text-2xl font-bold text-white">
            {formatCurrency(goal.current_amount, currency)}
          </span>
          <span className="text-[13px] text-white/40">
            de {formatCurrency(goal.target_amount, currency)}
          </span>
        </div>

        <div className="relative">
          <div className="h-2.5 bg-white/[0.04] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isCompleted
                  ? 'bg-[#00FFaa]'
                  : 'bg-[#00FFaa]'
              }`}
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-[11px] font-semibold text-white/50">
              {progress.toFixed(1)}%
            </span>
            {!isCompleted && (
              <span className="text-[11px] text-white/40">
                Faltan {formatCurrency(remaining, currency)}
              </span>
            )}
          </div>
        </div>

        {isCompleted && (
          <div className="mt-3 p-3 bg-[#00FFaa]/10 border border-[#00FFaa]/20 rounded-xl">
            <p className="text-[13px] font-semibold text-[#00FFaa] text-center">
              Felicitaciones! Has alcanzado tu meta
            </p>
          </div>
        )}

        {isOverdue && !isCompleted && (
          <div className="mt-3 p-3 bg-[#FFB800]/10 border border-[#FFB800]/20 rounded-xl">
            <p className="text-[13px] font-semibold text-[#FFB800] text-center">
              Meta vencida
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
