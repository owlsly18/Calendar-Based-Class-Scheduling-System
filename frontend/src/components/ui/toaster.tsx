import { useEffect, useState, useCallback } from "react";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastOptions {
  title: string;
  description?: string;
  variant?: "default" | "success" | "destructive";
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

type ToastHandler = (toast: ToastItem) => void;

const _handlers: ToastHandler[] = [];
let _id = 0;

export function toast(options: ToastOptions) {
  const item: ToastItem = { ...(options as ToastItem), id: ++_id };
  _handlers.forEach((h) => h(item));
}

export function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((t: ToastItem) => {
    setToasts((prev) => [...prev, t]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== t.id));
    }, t.duration ?? 4000);
  }, []);

  useEffect(() => {
    _handlers.push(addToast);
    return () => {
      const idx = _handlers.indexOf(addToast);
      if (idx > -1) _handlers.splice(idx, 1);
    };
  }, [addToast]);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex items-start gap-3 rounded-xl border p-4 shadow-lg bg-white animate-in slide-in-from-right-full",
            t.variant === "destructive" && "border-red-200 bg-red-50",
            t.variant === "success" && "border-emerald-200 bg-emerald-50",
          )}
        >
          {t.variant === "success" && (
            <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
          )}
          {t.variant === "destructive" && (
            <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
          )}
          {(!t.variant || t.variant === "default") && (
            <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                "text-sm font-medium",
                t.variant === "destructive" && "text-red-800",
                t.variant === "success" && "text-emerald-800",
              )}
            >
              {t.title}
            </p>
            {t.description && (
              <p
                className={cn(
                  "text-xs mt-0.5",
                  t.variant === "destructive"
                    ? "text-red-600"
                    : t.variant === "success"
                      ? "text-emerald-600"
                      : "text-muted-foreground",
                )}
              >
                {t.description}
              </p>
            )}
          </div>
          <button
            onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
