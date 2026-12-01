interface ThemeToggleProps {
  theme: "dark" | "light";
  onToggle: () => void;
}

/**
 * Machined circular toggle between Dark Celestial and Warm Parchment themes.
 */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle group inline-flex h-11 w-11 items-center justify-center rounded-full border border-station-border bg-[var(--bezel-inner-bg)] p-0 text-ink shadow-[inset_0_1px_0_var(--bezel-highlight)] transition-[border-color,background-color,transform] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-station-hover-border hover:bg-station-hover active:scale-95"
      onClick={onToggle}
      aria-pressed={!isDark}
      aria-label={
        isDark
          ? "Switch to Warm Parchment light theme"
          : "Switch to Dark Celestial theme"
      }
      title={isDark ? "Switch to Warm Parchment" : "Switch to Dark Celestial"}
    >
      <span
        className="theme-toggle-glyph inline-flex text-accent transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:rotate-12"
        aria-hidden="true"
      >
        {isDark ? (
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="4.25" />
            <path d="M12 2.75v2.25M12 19v2.25M2.75 12H5M19 12h2.25M5.46 5.46l1.6 1.6M16.94 16.94l1.6 1.6M18.54 5.46l-1.6 1.6M7.06 16.94l-1.6 1.6" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />
          </svg>
        )}
      </span>
    </button>
  );
}
