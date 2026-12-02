import { ArrowLeft, ChevronDown, LocateFixed, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import type { Station } from "@/lib/model";
import { cn } from "@/lib/utils";

/**
 * Sticky top bar: the station name is the title. At the root station it opens a
 * short menu of the stations chosen lately; the position button opens the station
 * panel (and so does the title when there is no menu to show).
 * The top padding keeps it under the iOS status bar in standalone mode.
 */
export function AppHeader({
  title,
  arrival,
  canGoBack,
  locating,
  recent,
  onBack,
  onPick,
  onSelect,
}: {
  /** Station name; empty before one is chosen. */
  title: string;
  /** Clock time the followed departure arrives here, shown after the name. */
  arrival?: string;
  canGoBack: boolean;
  locating: boolean;
  /** The other stations chosen in the station panel, latest first. */
  recent: Station[];
  onBack: () => void;
  /** Open the station panel. */
  onPick: () => void;
  /** A station chosen in the menu. */
  onSelect: (station: Station) => void;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const hasMenu = !canGoBack && title !== "" && recent.length > 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 bg-background/85 pt-top backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2 sm:px-4">
        {canGoBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={t.nav.back}
            className="flex size-10 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-3"
          >
            <ArrowLeft aria-hidden className="size-5" />
          </button>
        ) : null}
        <div ref={menu} className="relative flex min-w-0 flex-1">
          <button
            type="button"
            onClick={hasMenu ? () => setOpen(!open) : onPick}
            aria-label={hasMenu ? undefined : t.nav.pickStation}
            aria-haspopup={hasMenu ? "menu" : undefined}
            aria-expanded={hasMenu ? open : undefined}
            className={cn(
              "flex max-w-full min-w-0 items-center gap-1.5 rounded-md py-1.5 pr-2 text-left outline-none focus-visible:ring-3",
              canGoBack ? "pl-1" : "pl-2",
            )}
          >
            <h1 className="truncate text-xl font-semibold tracking-tight text-brand">
              {title || t.brand}
            </h1>
            {arrival ? (
              <span className="shrink-0 text-muted-foreground tabular-nums">({arrival})</span>
            ) : null}
            {hasMenu ? (
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-5 shrink-0 text-brand transition-transform",
                  open && "rotate-180",
                )}
              />
            ) : null}
            {title ? null : (
              <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            )}
          </button>
          {hasMenu && open ? (
            <div
              role="menu"
              aria-label={t.nav.recent}
              className="absolute top-full left-0 mt-2 w-72 max-w-[calc(100vw-1rem)] animate-fade-in overflow-hidden rounded-xl border bg-card py-1 shadow-xl shadow-black/50"
            >
              {recent.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onSelect(s);
                  }}
                  className="block w-full truncate px-4 py-3 text-left outline-none focus-visible:bg-muted active:bg-muted"
                >
                  {s.name}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onPick}
          aria-label={t.nav.locate}
          className="flex size-10 shrink-0 items-center justify-center rounded-md outline-none focus-visible:ring-3"
        >
          <LocateFixed
            aria-hidden
            className={cn("size-5 text-brand", locating && "animate-pulse")}
          />
        </button>
      </div>
      {/* Horizon line: a strip of the neon sign. */}
      <div
        aria-hidden
        className="h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent shadow-[0_0_10px_var(--brand-glow)]"
      />
    </header>
  );
}
