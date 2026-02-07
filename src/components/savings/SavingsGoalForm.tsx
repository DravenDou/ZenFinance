import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { CreateSavingsGoalInput, UpdateSavingsGoalInput, SavingsGoal } from '@/hooks/useSavingsGoals';

interface SavingsGoalFormProps {
  onSubmit: (data: CreateSavingsGoalInput | UpdateSavingsGoalInput) => Promise<void>;
  onClose: () => void;
  initialData?: SavingsGoal;
}

export default function SavingsGoalForm({ onSubmit, onClose, initialData }: SavingsGoalFormProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    target_amount: initialData?.target_amount || 0,
    current_amount: initialData?.current_amount || 0,
    deadline: initialData?.deadline || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast('El nombre es obligatorio', 'error');
      return;
    }

    if (formData.target_amount <= 0) {
      toast('El monto objetivo debe ser mayor a 0', 'error');
      return;
    }

    if (!formData.deadline) {
      toast('La fecha límite es obligatoria', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(formData);
      toast(initialData ? 'Meta actualizada' : 'Meta creada', 'success');
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Error al guardar meta', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-2">
          Nombre de la meta
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="input-base"
          placeholder="Ej: Fondo de emergencia"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] font-medium text-white/60 mb-2">
            Monto objetivo
          </label>
          <input
            type="number"
            value={formData.target_amount || ''}
            onChange={(e) => setFormData({ ...formData, target_amount: parseFloat(e.target.value) || 0 })}
            className="input-base"
            placeholder="0.00"
            step="0.01"
            min="0"
            required
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-white/60 mb-2">
            Monto actual
          </label>
          <input
            type="number"
            value={formData.current_amount || ''}
            onChange={(e) => setFormData({ ...formData, current_amount: parseFloat(e.target.value) || 0 })}
            className="input-base"
            placeholder="0.00"
            step="0.01"
            min="0"
          />
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-white/60 mb-2">
          Fecha limite
        </label>
        <input
          type="date"
          value={formData.deadline}
          onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
          className="input-base"
          required
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-white/[0.03] border border-white/[0.06] text-white/70 hover:bg-white/[0.08] hover:text-white hover:border-white/[0.1] transition-all duration-200 disabled:opacity-40"
          disabled={submitting}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="flex-1 px-6 py-3.5 rounded-xl text-[13px] font-semibold bg-gradient-to-r from-[#00FFaa] to-[#00E699] text-[#050506] hover:from-[#00E699] hover:to-[#00D68F] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-[#00FFaa]/20 hover:shadow-[#00FFaa]/30 transition-all duration-200"
          disabled={submitting}
        >
          {submitting ? 'Guardando...' : initialData ? 'Actualizar' : 'Crear Meta'}
        </button>
      </div>
    </form>
  );
}
