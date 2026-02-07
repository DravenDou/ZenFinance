import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import Header from '@/components/layout/Header';
import { supabase } from '@/lib/supabase';
import { CURRENCY_CONFIG } from '@/lib/constants';
import { LogOut, User, DollarSign } from 'lucide-react';
import type { Currency } from '@/types/database';

const currencies: Currency[] = ['USD', 'EUR', 'BOB'];

export default function SettingsPage() {
  const { profile, signOut, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [currency, setCurrency] = useState<Currency>((profile?.currency as Currency) || 'USD');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), currency })
      .eq('id', profile.id);
    if (error) {
      toast(error.message, 'error');
    } else {
      toast('Perfil actualizado', 'success');
      await refreshProfile();
    }
    setSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Header title="Ajustes" />

      <div className="space-y-6">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 border border-white/5">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Perfil</h2>
              <p className="text-sm text-slate-400">Información personal</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Nombre completo</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="input-base"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Correo electrónico</label>
              <input type="email" value={profile?.id ? '' : ''} className="input-base opacity-50 cursor-not-allowed" disabled placeholder="--" />
              <p className="text-xs text-surface-400 mt-1">El correo no puede ser modificado</p>
            </div>

            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Guardar Cambios'}
            </button>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-white/5">
              <DollarSign size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Moneda</h2>
              <p className="text-sm text-slate-400">Moneda predeterminada para reportes</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {currencies.map(c => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-sm font-medium transition-all ${
                  currency === c
                    ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                    : 'border-white/5 text-slate-400 hover:bg-white/[0.03]'
                }`}
              >
                <span className="text-2xl font-bold">{CURRENCY_CONFIG[c].symbol}</span>
                <span>{CURRENCY_CONFIG[c].name}</span>
              </button>
            ))}
          </div>
          {currency !== profile?.currency && (
            <button onClick={handleSave} disabled={saving} className="btn-primary mt-4">
              Aplicar Cambio de Moneda
            </button>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-danger-500/10 flex items-center justify-center text-danger-400 border border-white/5">
                <LogOut size={20} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Sesión</h2>
                <p className="text-sm text-slate-400">Cerrar sesión de tu cuenta</p>
              </div>
            </div>
            <button onClick={signOut} className="btn-danger">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
