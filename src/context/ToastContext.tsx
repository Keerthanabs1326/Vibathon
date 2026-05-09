import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "../lib/utils";

type ToastTone = "success" | "error" | "info";

type ToastItem = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

type ToastContextType = {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setItems((current) => [...current, { ...toast, id }]);

    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-5 top-5 z-[100] flex w-[min(92vw,24rem)] flex-col gap-3">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              className={cn(
                "glass-card flex items-start gap-3 border p-4 shadow-2xl",
                item.tone === "success" && "border-emerald-500/20 bg-emerald-500/10",
                item.tone === "error" && "border-red-500/20 bg-red-500/10",
                item.tone === "info" && "border-blue-500/20 bg-blue-500/10",
              )}
            >
              <div className="mt-0.5">
                {item.tone === "success" && <CheckCircle2 className="h-5 w-5 text-emerald-300" />}
                {item.tone === "error" && <AlertCircle className="h-5 w-5 text-red-300" />}
                {item.tone === "info" && <Info className="h-5 w-5 text-blue-300" />}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{item.title}</p>
                {item.description && <p className="mt-1 text-xs text-slate-300">{item.description}</p>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}
