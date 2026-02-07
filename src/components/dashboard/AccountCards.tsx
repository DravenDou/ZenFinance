import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Layers } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { ACCOUNT_TYPE_LABELS } from '@/lib/constants';
import LucideIcon from '@/components/ui/LucideIcon';
import type { Account, Currency } from '@/types/database';

interface AccountCardsProps {
  accounts: Account[];
  currency: Currency;
}

export default function AccountCards({ accounts, currency }: AccountCardsProps) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-white">Mis Cuentas</h3>
        <Link to="/accounts" className="btn-pill">
          <Plus size={14} /> Agregar
        </Link>
      </div>
      <div className="space-y-1">
        {accounts.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-white/30 text-sm">
            <div className="w-12 h-12 rounded-full bg-white/[0.03] flex items-center justify-center mb-3">
              <Layers size={20} strokeWidth={1.25} />
            </div>
            <p>Sin cuentas registradas</p>
          </div>
        ) : (
          accounts.map((account, i) => (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-white/[0.02] transition-colors"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: account.color + '15', color: account.color }}
              >
                <LucideIcon name={account.icon} size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-white truncate">{account.name}</p>
                <p className="text-[11px] text-white/30">{ACCOUNT_TYPE_LABELS[account.type]}</p>
              </div>
              <span className={`text-[13px] font-semibold ${Number(account.balance) >= 0 ? 'text-white' : 'text-[#FF4D6A]'}`}>
                {formatCurrency(Number(account.balance), currency)}
              </span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
