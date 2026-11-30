import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ToastMessage } from '../types/evaluation';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none no-print"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const styles = {
            success: {
              border: 'border-emerald-500/35',
              icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
            },
            error: {
              border: 'border-red-500/45',
              icon: <XCircle className="w-5 h-5 text-red-400 shrink-0" />,
            },
            warning: {
              border: 'border-yellow-400/50',
              icon: <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0" />,
            },
            info: {
              border: 'border-zinc-700',
              icon: <Info className="w-5 h-5 text-yellow-400 shrink-0" />,
            },
          }[toast.type];

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-xl bg-zinc-950/95 backdrop-blur-md text-white ${styles.border}`}
            >
              {styles.icon}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white leading-snug">{toast.title}</p>
                <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg transition-colors shrink-0 cursor-pointer"
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
