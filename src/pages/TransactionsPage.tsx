import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ArrowLeftRight, Trash2, Repeat } from 'lucide-react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { ListSkeleton } from '@/components/ui/LoadingSkeleton';
import TransactionForm from '@/components/transactions/TransactionForm';
import TransactionFiltersComponent from '@/components/transactions/TransactionFilters';
import LucideIcon from '@/components/ui/LucideIcon';
import { useToast } from '@/components/ui/Toast';
import { useTransactions, type TransactionFilters } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Currency, TransactionWithRelations } from '@/types/database';

function groupByDate(transactions: TransactionWithRelations[]): Record<string, TransactionWithRelations[]> {
  const groups: Record<string, TransactionWithRelations[]> = {};
  for (const t of transactions) {
    const key = t.transaction_date;
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  }
  return groups;
}

export default function TransactionsPage() {
  const { profile } = useAuth();
  const currency = (profile?.currency || 'USD') as Currency;
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>({ type: 'all' });
  const { transactions, loading, createTransaction, deleteTransaction, undoDelete, refresh } = useTransactions(filters);
  const { accounts, refresh: refreshAccounts } = useAccounts();
  const { categories } = useCategories();
  const { toast } = useToast();

  const grouped = useMemo(() => groupByDate(transactions), [transactions]);

  const handleCreate = async (data: Parameters<typeof createTransaction>[0]) => {
    const result = await createTransaction(data);
    if (!result.error) {
      await refreshAccounts();
    }
    return result;
  };

  const handleDelete = async (id: string) => {
    const result = await deleteTransaction(id);
    if (result.error) {
      toast(result.error, 'error');
    } else {
      await refreshAccounts();
      toast('Transacción eliminada', 'success', async () => {
        await undoDelete(id);
        await refreshAccounts();
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Header
        title="Transacciones"
        action={
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={18} /> Nueva
          </button>
        }
      />

      <TransactionFiltersComponent
        filters={filters}
        onChange={setFilters}
        accounts={accounts}
        categories={categories}
      />

      <div className="mt-6">
        {loading ? (
          <div className="card"><ListSkeleton /></div>
        ) : transactions.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={ArrowLeftRight}
              title="Sin transacciones"
              description="Registra ingresos y gastos para llevar el control de tus finanzas."
              action={
                <button onClick={() => setShowForm(true)} className="btn-primary">
                  <Plus size={18} /> Nueva Transacción
                </button>
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {Object.entries(grouped).map(([date, items]) => (
                <motion.div
                  key={date}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card overflow-hidden"
                >
                  <div className="px-5 py-3 bg-white/[0.02] border-b border-white/[0.04]">
                    <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">
                      {formatDate(date)}
                    </p>
                  </div>
                  <div className="divide-y divide-white/[0.04]">
                    {items.map(t => (
                      <div key={t.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors group">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/[0.04]"
                          style={{ backgroundColor: t.categories.color + '15', color: t.categories.color }}
                        >
                          <LucideIcon name={t.categories.icon} size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-white truncate">
                            {t.description || t.categories.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] text-white/40">
                            <span>{t.accounts.name} &middot; {t.categories.name}</span>
                            {t.is_recurring && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#00FFaa]/10 text-[#00FFaa] text-[10px] font-semibold">
                                <Repeat size={10} />
                                {t.recurrence_type === 'weekly' ? 'Semanal' : 'Mensual'}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className={`text-[13px] font-semibold ${t.amount >= 0 ? 'text-[#00FFaa]' : 'text-[#FF4D6A]'}`}>
                          {t.amount >= 0 ? '+' : ''}{formatCurrency(t.amount, currency)}
                        </span>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-[#FF4D6A] transition-all p-1"
                          title="Eliminar"
                        >
                          <Trash2 size={16} strokeWidth={1.5} />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva Transacción">
        <TransactionForm
          accounts={accounts}
          categories={categories}
          onSubmit={handleCreate}
          onClose={() => { setShowForm(false); refresh(); }}
        />
      </Modal>
    </div>
  );
}
