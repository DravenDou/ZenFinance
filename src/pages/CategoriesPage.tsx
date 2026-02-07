import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Tags, Edit2, Trash2 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import CategoryForm from '@/components/categories/CategoryForm';
import LucideIcon from '@/components/ui/LucideIcon';
import { useToast } from '@/components/ui/Toast';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type { Category, CategorySpending, Currency } from '@/types/database';

export default function CategoriesPage() {
  const { profile, user } = useAuth();
  const currency = (profile?.currency || 'USD') as Currency;
  const { expenseCategories, incomeCategories, loading, createCategory, updateCategory, deleteCategory } = useCategories();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [spending, setSpending] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!user) return;
    const now = new Date();
    supabase.rpc('get_category_spending', { p_month: now.getMonth() + 1, p_year: now.getFullYear() })
      .then(({ data }) => {
        const map: Record<string, number> = {};
        (data as CategorySpending[] || []).forEach(d => { map[d.category_id] = Number(d.spent); });
        setSpending(map);
      });
  }, [user]);

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`¿Eliminar la categoría "${cat.name}"?`)) return;
    const result = await deleteCategory(cat.id);
    if (result.error) toast(result.error, 'error');
    else toast('Categoría eliminada', 'success');
  };

  const renderSection = (title: string, cats: Category[], isExpense: boolean) => (
    <div>
      <h3 className="text-[13px] font-semibold text-white/40 uppercase tracking-wider mb-4">
        {title} ({cats.length})
      </h3>
      {cats.length === 0 ? (
        <p className="text-[13px] text-white/30 py-4">Sin categorias en esta seccion.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cats.map((cat, i) => {
            const spent = spending[cat.id] || 0;
            const budgetPct = cat.monthly_budget && cat.monthly_budget > 0 ? (spent / Number(cat.monthly_budget)) * 100 : 0;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="card-hover p-4 group relative"
              >
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditing(cat)} className="p-1.5 rounded-lg hover:bg-white/[0.05] text-white/30 hover:text-white/60">
                    <Edit2 size={13} strokeWidth={1.5} />
                  </button>
                  {!cat.is_default && (
                    <button onClick={() => handleDelete(cat)} className="p-1.5 rounded-lg hover:bg-[#FF4D6A]/10 text-white/30 hover:text-[#FF4D6A]">
                      <Trash2 size={13} strokeWidth={1.5} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.04]"
                    style={{ backgroundColor: cat.color + '15', color: cat.color }}
                  >
                    <LucideIcon name={cat.icon} size={16} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{cat.name}</p>
                    {isExpense && cat.monthly_budget && (
                      <p className="text-[11px] text-white/40">
                        {formatCurrency(spent, currency)} / {formatCurrency(Number(cat.monthly_budget), currency)}
                      </p>
                    )}
                  </div>
                </div>

                {isExpense && cat.monthly_budget && Number(cat.monthly_budget) > 0 && (
                  <div className="h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(budgetPct, 100)}%`,
                        backgroundColor: budgetPct > 100 ? '#FF4D6A' : budgetPct > 80 ? '#FFB800' : cat.color,
                      }}
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Header
        title="Categorías"
        action={
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={18} /> Nueva
          </button>
        }
      />

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : expenseCategories.length === 0 && incomeCategories.length === 0 ? (
        <div className="card">
          <EmptyState icon={Tags} title="Sin categorías" description="Las categorías se crean automáticamente al registrarte." />
        </div>
      ) : (
        <div className="space-y-8">
          {renderSection('Gastos', expenseCategories, true)}
          {renderSection('Ingresos', incomeCategories, false)}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva Categoría">
        <CategoryForm onSubmit={createCategory} onClose={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Editar Categoría">
        {editing && (
          <CategoryForm
            category={editing}
            onSubmit={data => updateCategory(editing.id, data)}
            onClose={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
