"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { Check, Info, Loader2, TriangleAlert, X } from "lucide-react"

// the site's own toasts: a calm card like the other cards, with a small status mark instead of a coloured box.
// green tick for done, red for an error, amber for a warning, ink for news. styles in globals.css ("toasts")
const Mark = ({ tone, children }: { tone: "ok" | "error" | "warn" | "info"; children: React.ReactNode }) => (
  <span data-toast-mark={tone} className="toast-mark">
    {children}
  </span>
)

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      // desktop: bottom right, above the chat button. phones (sonner's own width rule): across the bottom, above it too
      position="bottom-right"
      offset={{ bottom: 84, right: 16 }}
      mobileOffset={{ bottom: "calc(max(0.75rem, env(safe-area-inset-bottom)) + 3.75rem)", left: 12, right: 12 }}
      gap={10}
      icons={{
        success: (
          <Mark tone="ok">
            <Check className="size-3" strokeWidth={3} />
          </Mark>
        ),
        info: (
          <Mark tone="info">
            <Info className="size-3" strokeWidth={2.5} />
          </Mark>
        ),
        warning: (
          <Mark tone="warn">
            <TriangleAlert className="size-3" strokeWidth={2.5} />
          </Mark>
        ),
        error: (
          <Mark tone="error">
            <X className="size-3" strokeWidth={3} />
          </Mark>
        ),
        loading: <Loader2 className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none" />,
      }}
      toastOptions={{
        classNames: {
          toast: "bb-toast",
          title: "bb-toast-title",
          description: "bb-toast-text",
          closeButton: "bb-toast-close",
          actionButton: "bb-toast-action",
          cancelButton: "bb-toast-cancel",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
