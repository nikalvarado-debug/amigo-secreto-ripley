import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4">
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
          isError ? 'bg-rose-600' : 'bg-[#2D1422]'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-200" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF6FA8]" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
