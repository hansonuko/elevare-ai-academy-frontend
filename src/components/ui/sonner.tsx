"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          // Sonner ships its own hardcoded red/green/amber/blue for these four types —
          // without overriding them, every toast.error() rendered a stock alert red no
          // matter what the rest of the app looked like (found live, 2026-12-23). Pin them
          // to the same brand tokens inline errors/badges already use.
          "--error-bg": "var(--popover)",
          "--error-text": "var(--destructive)",
          "--error-border": "var(--destructive)",
          "--success-bg": "var(--popover)",
          "--success-text": "var(--state-success)",
          "--success-border": "var(--state-success)",
          "--warning-bg": "var(--popover)",
          "--warning-text": "var(--state-warning)",
          "--warning-border": "var(--state-warning)",
          "--info-bg": "var(--popover)",
          "--info-text": "var(--state-info)",
          "--info-border": "var(--state-info)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
