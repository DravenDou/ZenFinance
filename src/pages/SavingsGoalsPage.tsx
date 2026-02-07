import { useState } from 'react';
import { Plus, Target } from 'lucide-react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { ListSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/components/ui/Toast';
import SavingsGoalCard from '@/components/savings/SavingsGoalCard';
import SavingsGoalForm from '@/components/savings/SavingsGoalForm';
import { useSavingsGoals, type SavingsGoal, type CreateSavingsGoalInput, type UpdateSavingsGoalInput } from '@/hooks/useSavingsGoals';
import { useAuth } from '@/contexts/AuthContext';
import type { Currency } from '@/types/database';

export default function SavingsGoalsPage() {
  const { profile } = useAuth();
  const currency = (profile?.currency || 'USD') as Currency;
  const { goals, loading, createGoal, updateGoal, deleteGoal, addToGoal } = useSavingsGoals();
  const { toast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | undefined>();
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | undefined>();
  const [addAmount, setAddAmount] = useState(0);

  const handleCreate = async (data: CreateSavingsGoalInput) => {
    try {
      await createGoal(data);
      setShowForm(false);
    } catch (error) {
      throw error;
    }
  };

  const handleUpdate = async (data: UpdateSavingsGoalInput) => {
    if (!editingGoal) return;
    try {
      await updateGoal(editingGoal.id, data);
      setShowForm(false);
      setEditingGoal(undefined);
    } catch (error) {
      throw error;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGoal(id);
      toast('Meta eliminada', 'success');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Error al eliminar meta', 'error');
    }
  };

  const handleAddFunds = async () => {
    if (!selectedGoal || addAmount <= 0) {
      toast('Ingresa un monto válido', 'error');
      return;
    }

    try {
      await addToGoal(selectedGoal.id, addAmount);
      toast('Fondos agregados', 'success');
      setShowAddFunds(false);
      setSelectedGoal(undefined);
      setAddAmount(0);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Error al agregar fondos', 'error');
    }
  };

  const openEditForm = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setShowForm(true);
  };

  const openAddFundsModal = (goal: SavingsGoal) => {
    setSelectedGoal(goal);
    setShowAddFunds(true);
    setAddAmount(0);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingGoal(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Header
        title="Metas de Ahorro"
        action={
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={18} /> Nueva Meta
          </button>
        }
      />

      <div className="mt-6">
        {loading ? (
          <div className="card">
            <ListSkeleton />
          </div>
        ) : goals.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={Target}
              title="Sin metas de ahorro"
              description="Define metas con montos objetivo y fechas límite para alcanzar tus objetivos financieros."
              action={
                <button onClick={() => setShowForm(true)} className="btn-primary">
                  <Plus size={18} /> Crear Meta
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {goals.map((goal) => (
              <SavingsGoalCard
                key={goal.id}
                goal={goal}
                currency={currency}
                onEdit={openEditForm}
                onDelete={handleDelete}
                onAddFunds={openAddFundsModal}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        open={showForm}
        onClose={closeForm}
        title={editingGoal ? 'Editar Meta' : 'Nueva Meta'}
      >
        <SavingsGoalForm
          onSubmit={editingGoal ? handleUpdate : handleCreate}
          onClose={closeForm}
          initialData={editingGoal}
        />
      </Modal>

      <Modal
        open={showAddFunds}
        onClose={() => {
          setShowAddFunds(false);
          setSelectedGoal(undefined);
          setAddAmount(0);
        }}
        title="Agregar Fondos"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-[13px] font-semibold text-white mb-2">
              Meta: {selectedGoal?.name}
            </label>
            <p className="text-[11px] text-white/40">
              Progreso actual: {selectedGoal?.current_amount} / {selectedGoal?.target_amount}
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-white/60 mb-2">
              Monto a agregar
            </label>
            <input
              type="number"
              value={addAmount || ''}
              onChange={(e) => setAddAmount(parseFloat(e.target.value) || 0)}
              className="input-base"
              placeholder="0.00"
              step="0.01"
              min="0"
              autoFocus
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowAddFunds(false);
                setSelectedGoal(undefined);
                setAddAmount(0);
              }}
              className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-white/[0.03] border border-white/[0.06] text-white/70 hover:bg-white/[0.08] hover:text-white hover:border-white/[0.1] transition-all duration-200"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleAddFunds}
              className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-gradient-to-r from-[#00FFaa] to-[#00E699] text-[#050506] hover:from-[#00E699] hover:to-[#00D68F] shadow-lg shadow-[#00FFaa]/20 hover:shadow-[#00FFaa]/30 transition-all duration-200"
            >
              Agregar Fondos
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
