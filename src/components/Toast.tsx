import { useEffect, useRef, useState, type ReactNode } from "react";
import { secondaryButtonClass } from "./styles";

interface ToastProps {
  kind: "error" | "success";
  title: string;
  message: string;
  onDismiss: () => void;
  autoDismissMs?: number;
}

export function Toast({ kind, title, message, onDismiss, autoDismissMs }: ToastProps) {
  const [paused, setPaused] = useState(false);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (autoDismissMs === undefined || paused) return;
    const timer = window.setTimeout(() => onDismissRef.current(), autoDismissMs);
    return () => window.clearTimeout(timer);
  }, [autoDismissMs, paused]);

  const isError = kind === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className="toast-enter toast-elevation bezel-shell pointer-events-auto w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDismiss();
      }}
    >
      <div
        className={`bezel-core flex items-start gap-3 p-4 text-ink ${
          isError ? "border-danger/80" : "border-station-border"
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 font-display text-lg leading-tight font-semibold text-ink">{title}</p>
          <p className="m-0 mt-1 text-sm leading-relaxed text-muted">{message}</p>
        </div>
        <button
          type="button"
          aria-label="Dismiss notification"
          className={`${secondaryButtonClass} w-11 shrink-0 px-0 text-muted hover:text-ink md:w-10`}
          onClick={onDismiss}
        >
          <svg
            viewBox="0 0 16 16"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4.25 4.25l7.5 7.5M11.75 4.25l-7.5 7.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}

interface ToastViewportProps {
  children: ReactNode;
}

export function ToastViewport({ children }: ToastViewportProps) {
  return (
    <div className="pointer-events-none fixed inset-x-4 top-24 z-40 flex flex-col items-end gap-2.5 [--toast-from:-0.75rem] md:inset-x-auto md:top-24 md:right-8 md:w-[25rem]">
      {children}
    </div>
  );
}
