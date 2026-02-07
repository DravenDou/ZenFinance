import { useState } from 'react';
import { format } from 'date-fns';
import { Repeat } from 'lucide-react';
import LucideIcon from '@/components/ui/LucideIcon';
import { useToast } from '@/components/ui/Toast';
import { ACCOUNT_TYPE_LABELS } from '@/lib/constants';
import type { Account, Category, RecurrenceType } from '@/types/database';
import type { TransactionFormData } from '@/hooks/useTransactions';

interface TransactionFormProps {
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: TransactionFormData) => Promise<{ error: string | null }>;
  onClose: () => void;
}

export default function TransactionForm({ accounts, categories, onSubmit, onClose }: TransactionFormProps) {
  const { toast } = useToast();
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>('monthly');
  const [loading, setLoading] = useState(false);

  const filteredCategories = categories.filter(c => c.type === type);
  const selectedAccount = accounts.find(a => a.id === accountId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !accountId || !categoryId) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast('Ingresa un monto valido', 'error');
      return;
    }

    if (type === 'expense' && selectedAccount && selectedAccount.type !== 'credit_card') {
      if (numAmount > Number(selectedAccount.balance)) {
        toast(`Saldo insuficiente en ${selectedAccount.name}. Disponible: ${Number(selectedAccount.balance).toFixed(2)}`, 'error');
        return;
      }
    }

    setLoading(true);
    const result = await onSubmit({
      account_id: accountId,
      category_id: categoryId,
      amount: numAmount,
      description,
      transaction_date: transactionDate,
      type,
      is_recurring: isRecurring,
      recurrence_type: isRecurring ? recurrenceType : undefined,
    });

    if (result.error) {
      toast(result.error, 'error');
    } else {
      const msg = type === 'expense' ? 'Gasto registrado' : 'Ingreso registrado';
      toast(isRecurring ? `${msg} como recurrente (${recurrenceType === 'monthly' ? 'mensual' : 'semanal'})` : msg, 'success');
      onClose();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex rounded-2xl bg-white/[0.02] border border-white/[0.04] p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => { setType('expense'); setCategoryId(''); }}
          className={`flex-1 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
            type === 'expense'
              ? 'bg-gradient-to-r from-[#FF4D6A] to-[#FF6B7A] text-white shadow-lg shadow-[#FF4D6A]/25'
              : 'text-white/40 hover:text-white/60 hover:bg-white/[0.03]'
          }`}
        >
          Gasto
        </button>
        <button
          type="button"
          onClick={() => { setType('income'); setCategoryId(''); }}
          className={`flex-1 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
            type === 'income'
              ? 'bg-gradient-to-r from-[#00FFaa] to-[#00E699] text-[#050506] shadow-lg shadow-[#00FFaa]/25'
              : 'text-white/40 hover:text-white/60 hover:bg-white/[0.03]'
          }`}
        >
          Ingreso
        </button>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-2">Monto</label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className="input-base text-2xl font-semibold text-center"
          placeholder="0.00"
          required
        />
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-2">Cuenta</label>
        <select value={accountId} onChange={e => setAccountId(e.target.value)} className="input-base" required>
          <option value="">Seleccionar cuenta</option>
          {accounts.map(a => (
            <option key={a.id} value={a.id}>
              {a.name} ({ACCOUNT_TYPE_LABELS[a.type]})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-3">Categoria</label>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
          {filteredCategories.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-[11px] font-medium transition-all ${
                categoryId === cat.id
                  ? 'bg-[#00FFaa]/10 text-[#00FFaa] ring-1 ring-[#00FFaa]/30'
                  : 'bg-white/[0.03] text-white/50 hover:bg-white/[0.05] hover:text-white/70'
              }`}
            >
              <LucideIcon name={cat.icon} size={18} style={{ color: categoryId === cat.id ? '#00FFaa' : cat.color }} />
              <span className="truncate w-full text-center">{cat.name}</span>
            </button>
          ))}
        </div>
        {filteredCategories.length === 0 && (
          <p className="text-[13px] text-white/30 text-center py-4">Sin categorias de {type === 'expense' ? 'gasto' : 'ingreso'}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-medium text-white/60 mb-2">Fecha</label>
          <input
            type="date"
            value={transactionDate}
            onChange={e => setTransactionDate(e.target.value)}
            className="input-base"
            required
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-white/60 mb-2">Descripcion</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="input-base"
            placeholder="Opcional"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white/[0.02] border border-white/[0.04] p-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={e => setIsRecurring(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-white/10 rounded-full peer-checked:bg-[#00FFaa] transition-colors" />
            <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform peer-checked:translate-x-4" />
          </div>
          <div className="flex items-center gap-2">
            <Repeat size={16} className="text-white/40" strokeWidth={1.5} />
            <span className="text-[13px] font-medium text-white/70">Transaccion recurrente</span>
          </div>
        </label>
        {isRecurring && (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setRecurrenceType('weekly')}
              className={`flex-1 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                recurrenceType === 'weekly'
                  ? 'bg-[#00FFaa] text-[#050506]'
                  : 'bg-white/[0.03] text-white/50 hover:bg-white/[0.05]'
              }`}
            >
              Semanal
            </button>
            <button
              type="button"
              onClick={() => setRecurrenceType('monthly')}
              className={`flex-1 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                recurrenceType === 'monthly'
                  ? 'bg-[#00FFaa] text-[#050506]'
                  : 'bg-white/[0.03] text-white/50 hover:bg-white/[0.05]'
              }`}
            >
              Mensual
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-white/[0.03] border border-white/[0.06] text-white/70 hover:bg-white/[0.08] hover:text-white hover:border-white/[0.1] transition-all duration-200"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading || !categoryId}
          className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-gradient-to-r from-[#00FFaa] to-[#00E699] text-[#050506] hover:from-[#00E699] hover:to-[#00D68F] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-[#00FFaa]/20 hover:shadow-[#00FFaa]/30 transition-all duration-200"
        >
          {loading ? (
            <div className="w-5 h-5 mx-auto border-2 border-black/20 border-t-black rounded-full animate-spin" />
          ) : 'Guardar'}
        </button>
      </div>
    </form>
  );
}
