import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import LucideIcon, { AVAILABLE_ICONS } from '@/components/ui/LucideIcon';
import type { Category, CategoryType } from '@/types/database';
import type { CategoryFormData } from '@/hooks/useCategories';

const COLORS = ['#00FFaa', '#0EA5E9', '#F97316', '#EF4444', '#10B981', '#FFB800', '#EC4899', '#8B5CF6'];

interface CategoryFormProps {
  category?: Category;
  onSubmit: (data: CategoryFormData) => Promise<{ error: string | null }>;
  onClose: () => void;
}

export default function CategoryForm({ category, onSubmit, onClose }: CategoryFormProps) {
  const { toast } = useToast();
  const [name, setName] = useState(category?.name || '');
  const [type, setType] = useState<CategoryType>(category?.type || 'expense');
  const [icon, setIcon] = useState(category?.icon || 'tag');
  const [color, setColor] = useState(category?.color || COLORS[0]);
  const [budget, setBudget] = useState(category?.monthly_budget ? String(category.monthly_budget) : '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const result = await onSubmit({
      name: name.trim(),
      type,
      icon,
      color,
      monthly_budget: type === 'expense' && budget ? parseFloat(budget) : null,
    });
    if (result.error) {
      toast(result.error, 'error');
    } else {
      toast(category ? 'Categoria actualizada' : 'Categoria creada', 'success');
      onClose();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex rounded-2xl bg-white/[0.02] border border-white/[0.04] p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => setType('expense')}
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
          onClick={() => setType('income')}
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
        <label className="block text-[13px] font-medium text-white/60 mb-2">Nombre</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-base" placeholder="Nombre de la categoria" required />
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-3">Icono</label>
        <div className="grid grid-cols-6 gap-2 max-h-36 overflow-y-auto p-1">
          {AVAILABLE_ICONS.map(ic => (
            <button
              key={ic}
              type="button"
              onClick={() => setIcon(ic)}
              className={`p-2.5 rounded-xl transition-all ${
                icon === ic
                  ? 'bg-[#00FFaa]/10 ring-1 ring-[#00FFaa]/30'
                  : 'bg-white/[0.03] hover:bg-white/[0.05]'
              }`}
            >
              <LucideIcon name={ic} size={18} className={icon === ic ? 'text-[#00FFaa]' : 'text-white/40'} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-3">Color</label>
        <div className="flex gap-2.5 flex-wrap">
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

      {type === 'expense' && (
        <div>
          <label className="block text-[13px] font-medium text-white/60 mb-2">Presupuesto mensual (opcional)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={budget}
            onChange={e => setBudget(e.target.value)}
            className="input-base"
            placeholder="0.00"
          />
        </div>
      )}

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
          ) : category ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  );
}
