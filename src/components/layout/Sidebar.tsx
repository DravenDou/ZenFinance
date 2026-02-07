import { NavLink } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Home,
  Repeat,
  Layers,
  Grid3X3,
  Target,
  FileUp,
  Settings,
  LogOut,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Inicio' },
  { to: '/transactions', icon: Repeat, label: 'Transacciones' },
  { to: '/accounts', icon: Layers, label: 'Cuentas' },
  { to: '/categories', icon: Grid3X3, label: 'Categorias' },
  { to: '/savings-goals', icon: Target, label: 'Metas' },
  { to: '/import', icon: FileUp, label: 'Importar' },
  { to: '/settings', icon: Settings, label: 'Ajustes' },
];

export default function Sidebar() {
  const { signOut } = useAuth();

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-[#050506] h-screen sticky top-0 border-r border-white/[0.04]">
      <div className="p-7 pb-8">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#00FFaa]">
            <Sparkles size={18} className="text-[#050506]" strokeWidth={2} />
          </div>
          <span className="text-lg font-semibold text-white tracking-tight">ZenFinance</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[13px] font-medium transition-all ${
                isActive
                  ? 'bg-white/[0.04] text-white'
                  : 'text-white/40 hover:text-white/80 hover:bg-white/[0.02]'
              }`
            }
          >
            <item.icon size={18} strokeWidth={1.25} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 space-y-3">
        <div className="upgrade-card">
          <p className="font-semibold text-white text-sm mb-1">Pasar a Pro</p>
          <p className="text-[11px] text-white/50 mb-4 leading-relaxed">
            1 mes gratis y desbloquea funciones premium
          </p>
          <button className="w-full btn-primary py-2 text-xs font-semibold">
            Actualizar
          </button>
        </div>

        <div className="border-t border-white/[0.04] pt-3 space-y-0.5">
          <button className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-[13px] text-white/40 hover:text-white/80 hover:bg-white/[0.02] transition-all">
            <HelpCircle size={18} strokeWidth={1.25} />
            Ayuda e informacion
          </button>
          <button
            onClick={signOut}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-[13px] text-white/40 hover:text-[#FF4D6A] hover:bg-[#FF4D6A]/5 transition-all"
          >
            <LogOut size={18} strokeWidth={1.25} />
            Cerrar sesion
          </button>
        </div>
      </div>
    </aside>
  );
}
