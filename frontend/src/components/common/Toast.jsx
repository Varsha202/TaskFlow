import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';

  let icon = <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
  let borderClass = 'border-emerald-200 bg-white text-slate-800';
  if (isError) {
    icon = <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />;
    borderClass = 'border-rose-200 bg-white text-slate-800';
  } else if (isInfo) {
    icon = <Info className="w-5 h-5 text-blue-500 shrink-0" />;
    borderClass = 'border-blue-200 bg-white text-slate-800';
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 p-4 rounded-xl shadow-lg border max-w-md animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div className={`flex items-center gap-3 ${borderClass}`}>
        {icon}
        <p className="text-sm font-medium pr-2">{toast.message}</p>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
          aria-label="Dismiss toast"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
