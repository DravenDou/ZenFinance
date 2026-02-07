import { NavLink } from 'react-router-dom';
import { Home, Repeat, Target, Layers, Settings } from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Inicio' },
  { to: '/transactions', icon: Repeat, label: 'Movimientos' },
  { to: '/savings-goals', icon: Target, label: 'Metas' },
  { to: '/accounts', icon: Layers, label: 'Cuentas' },
  { to: '/settings', icon: Settings, label: 'Ajustes' },
];

export default function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#050506]/95 backdrop-blur-xl border-t border-white/[0.04] safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-[10px] font-medium transition-all min-w-0 ${
                isActive
                  ? 'text-[#00FFaa] bg-[#00FFaa]/8'
                  : 'text-white/35'
              }`
            }
          >
            <item.icon size={20} strokeWidth={1.25} />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
