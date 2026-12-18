"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Says what is missing and what to do about it. */
export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 px-5 py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="max-w-sm text-xs text-gray-500">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

const NOTICE = {
  info: "border-gray-200 bg-gray-50 text-gray-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  error: "border-red-200 bg-red-50 text-red-800",
};

/** One line above the content for something the person needs to know now. */
export function Notice({ tone = "info", children, action }: { tone?: keyof typeof NOTICE; children: ReactNode; action?: ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs", NOTICE[tone])}>
      <span>{children}</span>
      {action}
    </div>
  );
}

interface Toast {
  id: number;
  message: string;
  onUndo?: () => void;
}

const ToastContext = createContext<(message: string, onUndo?: () => void) => void>(() => {});

/** `const toast = useToast(); toast("Vendor archived", restore)` confirms a change and offers Undo for 7 seconds. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast>();
  const show = useCallback((message: string, onUndo?: () => void) => setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message, onUndo })), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 7000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-60 flex justify-center px-4">
        {toast && (
          <div key={toast.id} data-opens-panel className="pointer-events-auto flex items-center gap-4 rounded-lg bg-gray-900 px-4 py-3 text-xs text-white shadow-popover">
            <span>{toast.message}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  setToast(undefined);
                }}
                className="font-medium text-blue-200 hover:text-white"
              >
                Undo
              </button>
            )}
            <button type="button" aria-label="Dismiss" onClick={() => setToast(undefined)} className="text-gray-300 hover:text-white">
              <X className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
