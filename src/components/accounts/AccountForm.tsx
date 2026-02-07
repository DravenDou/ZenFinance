import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import LucideIcon from '@/components/ui/LucideIcon';
import { ACCOUNT_TYPE_LABELS, ACCOUNT_TYPE_ICONS } from '@/lib/constants';
import type { Account, AccountType } from '@/types/database';
import type { AccountFormData } from '@/hooks/useAccounts';

const COLORS = ['#00FFaa', '#0EA5E9', '#F97316', '#EF4444', '#10B981', '#FFB800', '#EC4899', '#8B5CF6'];
const accountTypes: AccountType[] = ['cash', 'bank', 'savings', 'credit_card'];

interface AccountFormProps {
  account?: Account;
  onSubmit: (data: AccountFormData) => Promise<{ error: string | null }>;
  onClose: () => void;
}

export default function AccountForm({ account, onSubmit, onClose }: AccountFormProps) {
  const { toast } = useToast();
  const [name, setName] = useState(account?.name || '');
  const [type, setType] = useState<AccountType>(account?.type || 'bank');
  const [balance, setBalance] = useState(account ? String(account.balance) : '0');
  const [color, setColor] = useState(account?.color || COLORS[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const result = await onSubmit({
      name: name.trim(),
      type,
      balance: parseFloat(balance) || 0,
      color,
      icon: ACCOUNT_TYPE_ICONS[type],
    });
    if (result.error) {
      toast(result.error, 'error');
    } else {
      toast(account ? 'Cuenta actualizada' : 'Cuenta creada', 'success');
      onClose();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-2">Nombre de la cuenta</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          className="input-base"
          placeholder="Mi cuenta bancaria"
          required
        />
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-3">Tipo de cuenta</label>
        <div className="grid grid-cols-2 gap-2">
          {accountTypes.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-[13px] font-medium transition-all ${
                type === t
                  ? 'bg-[#00FFaa] text-[#050506]'
                  : 'bg-white/[0.03] border border-white/[0.05] text-white/60 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <LucideIcon name={ACCOUNT_TYPE_ICONS[t]} size={18} strokeWidth={type === t ? 2 : 1.5} />
              {ACCOUNT_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {!account && (
        <div>
          <label className="block text-[13px] font-medium text-white/60 mb-2">Balance inicial</label>
          <input
            type="number"
            step="0.01"
            value={balance}
            onChange={e => setBalance(e.target.value)}
            className="input-base"
          />
        </div>
      )}

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-3">Color</label>
        <div className="flex gap-2.5">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-9 h-9 rounded-full transition-all ${
                color === c
                  ? 'ring-2 ring-offset-2 ring-offset-[#0C0C0E]'
                  : 'hover:scale-110'
              }`}
              style={{
                backgroundColor: c,
                ringColor: c,
              }}
            />
          ))}
        </div>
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
          disabled={loading}
          className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-gradient-to-r from-[#00FFaa] to-[#00E699] text-[#050506] hover:from-[#00E699] hover:to-[#00D68F] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-[#00FFaa]/20 hover:shadow-[#00FFaa]/30 transition-all duration-200"
        >
          {loading ? (
            <div className="w-5 h-5 mx-auto border-2 border-black/20 border-t-black rounded-full animate-spin" />
          ) : account ? 'Actualizar' : 'Crear Cuenta'}
        </button>
      </div>
    </form>
  );
}
