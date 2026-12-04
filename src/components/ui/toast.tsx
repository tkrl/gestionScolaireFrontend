import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

export type ToastVariant = "default" | "destructive"

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
}

interface ToastContextValue {
  toasts: Toast[]
  toast: (t: Omit<Toast, "id">) => void
  dismiss: (id: string) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  const toast = React.useCallback((t: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { id, ...t }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id))
    }, 5000)
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((x) => x.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map(({ id, title, description, variant }) => (
          <div
            key={id}
            className={cn(
              "pointer-events-auto flex w-full items-start gap-3 rounded-lg border p-4 text-sm shadow-lg transition-all animate-in slide-in-from-bottom-5",
              variant === "destructive"
                ? "border-destructive/50 bg-destructive text-destructive-foreground"
                : "border-input bg-background text-foreground"
            )}
          >
            <div className="flex flex-col gap-1 flex-1">
              {title && (
                <h5 className="font-semibold leading-none tracking-tight">
                  {title}
                </h5>
              )}
              {description && (
                <p className="text-muted-foreground line-clamp-3">{description}</p>
              )}
            </div>
            <button
              onClick={() => dismiss(id)}
              className="rounded-lg p-1 text-muted-foreground hover:bg-muted/50 transition-colors shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}
