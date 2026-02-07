import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertCircle, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
  undoAction?: () => void;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType, undoAction?: () => void) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let toastId = 0;

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: AlertCircle,
};

const colors = {
  success: 'border-brand-500/30',
  error: 'border-danger-500/30',
  info: 'border-blue-500/30',
};

const iconColors = {
  success: 'text-brand-400',
  error: 'text-danger-400',
  info: 'text-blue-400',
};

const titles = {
  success: 'Listo',
  error: 'Error',
  info: 'Info',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType = 'success', undoAction?: () => void) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type, undoAction }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  }, []);

  const remove = (id: number) => setToasts(prev => prev.filter(t => t.id !== id));

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] space-y-2 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => {
            const Icon = icons[t.type];
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 80, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 80, scale: 0.95 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className={`flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-lg pointer-events-auto ${colors[t.type]}`}
                style={{
                  background: 'rgba(21, 26, 35, 0.95)',
                  backdropFilter: 'blur(16px)',
                }}
              >
                <Icon size={20} className={`shrink-0 mt-0.5 ${iconColors[t.type]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">
                    {titles[t.type]}
                  </p>
                  <p className="text-sm text-slate-300">{t.message}</p>
                  {t.undoAction && (
                    <button
                      onClick={() => {
                        t.undoAction!();
                        remove(t.id);
                      }}
                      className="mt-2 text-xs font-semibold text-brand-400 hover:text-brand-300 hover:underline transition-colors"
                    >
                      Deshacer
                    </button>
                  )}
                </div>
                <button onClick={() => remove(t.id)} className="shrink-0 opacity-40 hover:opacity-100 transition-opacity text-slate-400">
                  <X size={16} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
