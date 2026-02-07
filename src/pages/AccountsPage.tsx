import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Wallet, Edit2, Trash2 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import AccountForm from '@/components/accounts/AccountForm';
import LucideIcon from '@/components/ui/LucideIcon';
import { useToast } from '@/components/ui/Toast';
import { useAccounts } from '@/hooks/useAccounts';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/format';
import { ACCOUNT_TYPE_LABELS } from '@/lib/constants';
import type { Account, Currency } from '@/types/database';

export default function AccountsPage() {
  const { profile } = useAuth();
  const currency = (profile?.currency || 'USD') as Currency;
  const { accounts, loading, totalBalance, createAccount, updateAccount, deleteAccount } = useAccounts();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);

  const handleDelete = async (account: Account) => {
    if (!window.confirm(`¿Eliminar la cuenta "${account.name}"?`)) return;
    const result = await deleteAccount(account.id);
    if (result.error) toast(result.error, 'error');
    else toast('Cuenta eliminada', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Header
        title="Cuentas"
        action={
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={18} /> Nueva Cuenta
          </button>
        }
      />

      <div className="card p-5 mb-6">
        <p className="text-[13px] text-white/40 mb-1">Balance Total</p>
        <p className={`text-3xl font-bold ${totalBalance >= 0 ? 'text-white' : 'text-[#FF4D6A]'}`}>
          {formatCurrency(totalBalance, currency)}
        </p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : accounts.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Wallet}
            title="Sin cuentas"
            description="Crea tu primera cuenta para empezar a registrar tus movimientos financieros."
            action={
              <button onClick={() => setShowForm(true)} className="btn-primary">
                <Plus size={18} /> Crear Cuenta
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {accounts.map((account, i) => (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card-hover p-5 group relative"
            >
              <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setEditing(account)}
                  className="p-1.5 rounded-lg hover:bg-white/[0.05] text-white/30 hover:text-white/60"
                >
                  <Edit2 size={14} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => handleDelete(account)}
                  className="p-1.5 rounded-lg hover:bg-[#FF4D6A]/10 text-white/30 hover:text-[#FF4D6A]"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center border border-white/[0.04]"
                  style={{ backgroundColor: account.color + '15', color: account.color }}
                >
                  <LucideIcon name={account.icon} size={20} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white">{account.name}</p>
                  <p className="text-[11px] text-white/40">{ACCOUNT_TYPE_LABELS[account.type]}</p>
                </div>
              </div>

              <p className={`text-2xl font-bold ${Number(account.balance) >= 0 ? 'text-white' : 'text-[#FF4D6A]'}`}>
                {formatCurrency(Number(account.balance), currency)}
              </p>

              <div className="mt-3 h-1 rounded-full overflow-hidden bg-white/[0.04]">
                <div className="h-full rounded-full" style={{ backgroundColor: account.color, width: totalBalance > 0 ? `${Math.min((Math.abs(Number(account.balance)) / totalBalance) * 100, 100)}%` : '0%' }} />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva Cuenta">
        <AccountForm onSubmit={createAccount} onClose={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Editar Cuenta">
        {editing && (
          <AccountForm
            account={editing}
            onSubmit={data => updateAccount(editing.id, data)}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
