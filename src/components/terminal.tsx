import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* --------------------------- Frame / Layout --------------------------- */

export function TerminalFrame({
  title = "sir-hengker@localhost",
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-3xl px-3 py-4 sm:px-6 sm:py-8", className)}>
      <div className="scanlines overflow-hidden rounded border border-primary/60 bg-card shadow-[0_0_40px_-10px_var(--phosphor)]">
        <div className="flex items-center gap-2 border-b border-primary/40 bg-secondary/40 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive/80" aria-hidden />
          <span className="h-2.5 w-2.5 rounded-full bg-accent/80" aria-hidden />
          <span className="h-2.5 w-2.5 rounded-full bg-primary/80" aria-hidden />
          <span className="ml-2 truncate text-xs text-muted-foreground">{title}</span>
        </div>
        <div className="relative z-[2] p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

/* --------------------------- Prompt --------------------------- */

export function Prompt({
  children,
  blink = false,
  tone = "primary",
  className,
}: {
  children: ReactNode;
  blink?: boolean;
  tone?: "primary" | "accent" | "danger" | "dim";
  className?: string;
}) {
  const toneClass =
    tone === "accent"
      ? "text-accent"
      : tone === "danger"
      ? "text-destructive"
      : tone === "dim"
      ? "text-muted-foreground"
      : "text-primary";
  return (
    <div className={cn("flex items-baseline gap-2 font-mono", toneClass, className)}>
      <span aria-hidden>&gt;</span>
      <span className={cn(blink && "caret-blink")}>{children}</span>
    </div>
  );
}

/* --------------------------- Button --------------------------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "accent";
  full?: boolean;
};

export const TerminalButton = forwardRef<HTMLButtonElement, BtnProps>(
  ({ variant = "primary", full, className, children, ...rest }, ref) => {
    const base =
      "inline-flex min-h-12 items-center justify-center rounded border px-4 py-2.5 text-sm font-medium uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";
    const variants: Record<string, string> = {
      primary:
        "border-primary text-primary hover:bg-primary hover:text-primary-foreground",
      ghost:
        "border-border/60 text-foreground hover:border-primary hover:text-primary",
      danger:
        "border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground",
      accent:
        "border-accent text-accent hover:bg-accent hover:text-accent-foreground",
    };
    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], full && "w-full", className)}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
TerminalButton.displayName = "TerminalButton";

/* --------------------------- Input --------------------------- */

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string };

export const TerminalInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...rest }, ref) => {
    const inputId = id ?? `in-${Math.random().toString(36).slice(2, 8)}`;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs uppercase tracking-wide text-muted-foreground">
            &gt; {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            "min-h-12 rounded border border-border bg-input/30 px-3 py-2 font-mono text-base text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            error && "border-destructive",
            className,
          )}
          {...rest}
        />
        {error && (
          <p className="text-xs uppercase text-destructive">&gt; ERROR: {error}</p>
        )}
      </div>
    );
  },
);
TerminalInput.displayName = "TerminalInput";

/* --------------------------- Textarea --------------------------- */

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string };

export const TerminalTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...rest }, ref) => {
    const inputId = id ?? `ta-${Math.random().toString(36).slice(2, 8)}`;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs uppercase tracking-wide text-muted-foreground">
            &gt; {label}
          </label>
        )}
        <textarea
          id={inputId}
          ref={ref}
          className={cn(
            "min-h-32 rounded border border-border bg-input/30 px-3 py-2 font-mono text-base text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            error && "border-destructive",
            className,
          )}
          {...rest}
        />
        {error && (
          <p className="text-xs uppercase text-destructive">&gt; ERROR: {error}</p>
        )}
      </div>
    );
  },
);
TerminalTextarea.displayName = "TerminalTextarea";
