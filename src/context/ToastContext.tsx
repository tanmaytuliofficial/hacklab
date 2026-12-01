import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X, Zap } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'reward';

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  points?: number;
}

interface ToastContextValue {
  showToast: (type: ToastType, title: string, message?: string, points?: number) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  reward: (points: number, message: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, message?: string, points?: number) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      setToasts((prev) => [...prev, { id, type, title, message, points }]);

      setTimeout(() => {
        removeToast(id);
      }, 4500);
    },
    [removeToast]
  );

  const success = useCallback((title: string, message?: string) => showToast('success', title, message), [showToast]);
  const error = useCallback((title: string, message?: string) => showToast('error', title, message), [showToast]);
  const info = useCallback((title: string, message?: string) => showToast('info', title, message), [showToast]);
  const reward = useCallback((points: number, message: string) => showToast('reward', `+${points} Points!`, message, points), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info, reward }}>
      {children}
      {/* Toast container floating on top right */}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-[#111115]/95 backdrop-blur-xl shadow-2xl transition-all duration-300 animate-in slide-in-from-top-2"
            style={{
              borderColor:
                t.type === 'reward'
                  ? 'rgba(255,255,255, 0.4)'
                  : t.type === 'error'
                  ? 'rgba(239, 68, 68, 0.3)'
                  : 'rgba(255, 255, 255, 0.1)',
            }}
          >
            {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#FFFFFF] shrink-0 mt-0.5" />}
            {t.type === 'reward' && <Zap className="w-5 h-5 text-[#FFFFFF] shrink-0 mt-0.5 animate-bounce" />}
            {t.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
            {t.type === 'info' && <Info className="w-5 h-5 text-zinc-200 shrink-0 mt-0.5" />}

            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-white tracking-wide">{t.title}</h4>
              {t.message && <p className="text-xs text-[#9CA3AF] mt-0.5 leading-relaxed">{t.message}</p>}
            </div>

            <button
              onClick={() => removeToast(t.id)}
              className="text-[#9CA3AF] hover:text-white p-1 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
