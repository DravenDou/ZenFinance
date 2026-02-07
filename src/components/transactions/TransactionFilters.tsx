import { Search, X } from 'lucide-react';
import type { Account, Category } from '@/types/database';
import type { TransactionFilters as TFilters } from '@/hooks/useTransactions';

interface TransactionFiltersProps {
  filters: TFilters;
  onChange: (filters: TFilters) => void;
  accounts: Account[];
  categories: Category[];
}

export default function TransactionFiltersComponent({ filters, onChange, accounts, categories }: TransactionFiltersProps) {
  const update = (patch: Partial<TFilters>) => onChange({ ...filters, ...patch });

  const hasActiveFilters = filters.dateFrom || filters.dateTo || filters.categoryId || filters.accountId || (filters.type && filters.type !== 'all') || filters.search;

  const clearFilters = () => onChange({ type: 'all' });

  return (
    <div className="card p-4 space-y-4">
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" strokeWidth={1.5} />
        <input
          type="text"
          value={filters.search || ''}
          onChange={e => update({ search: e.target.value })}
          placeholder="Buscar transacciones..."
          className="input-base pl-10"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-white/40 mb-1.5">Desde</label>
          <input
            type="date"
            value={filters.dateFrom || ''}
            onChange={e => update({ dateFrom: e.target.value || undefined })}
            className="input-base text-[13px] py-2"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-white/40 mb-1.5">Hasta</label>
          <input
            type="date"
            value={filters.dateTo || ''}
            onChange={e => update({ dateTo: e.target.value || undefined })}
            className="input-base text-[13px] py-2"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-white/40 mb-1.5">Cuenta</label>
          <select
            value={filters.accountId || ''}
            onChange={e => update({ accountId: e.target.value || undefined })}
            className="input-base text-[13px] py-2"
          >
            <option value="">Todas</option>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-white/40 mb-1.5">Tipo</label>
          <select
            value={filters.type || 'all'}
            onChange={e => update({ type: e.target.value as TFilters['type'] })}
            className="input-base text-[13px] py-2"
          >
            <option value="all">Todos</option>
            <option value="expense">Gastos</option>
            <option value="income">Ingresos</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <label className="text-[11px] font-medium text-white/40">Categoria:</label>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => update({ categoryId: undefined })}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${!filters.categoryId ? 'bg-[#00FFaa]/10 text-[#00FFaa]' : 'bg-white/[0.03] text-white/40 hover:text-white/60'}`}
          >
            Todas
          </button>
          {categories.slice(0, 8).map(c => (
            <button
              key={c.id}
              onClick={() => update({ categoryId: filters.categoryId === c.id ? undefined : c.id })}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${filters.categoryId === c.id ? 'bg-[#00FFaa]/10 text-[#00FFaa]' : 'bg-white/[0.03] text-white/40 hover:text-white/60'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button onClick={clearFilters} className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] text-[#FF4D6A] hover:bg-[#FF4D6A]/10 rounded-lg transition-colors">
          <X size={14} strokeWidth={1.5} /> Limpiar filtros
        </button>
      )}
    </div>
  );
}
