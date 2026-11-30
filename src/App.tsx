import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CalendarDays, CirclePlay, Clock, Loader2, RefreshCw, Settings } from "lucide-react";
import logo from "./assets/logo.png";
import { TodayPage } from "./pages/TodayPage";
import { SettingsPage } from "./pages/SettingsPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SetupWizard } from "./components/SetupWizard";
import { UpdateBanner } from "./components/UpdateBanner";
import { startClock, useAppStore } from "./store/useAppStore";
import { useUpdateStore } from "./store/useUpdateStore";
import { cn } from "./lib/cn";
import { useTour } from "./lib/useTour";
import { useGuide } from "./lib/useGuide";
import { Toast, type ToastData } from "./components/ui/Toast";
import { Button } from "./components/ui/Button";

type Tab = "today" | "history" | "settings";

export default function App() {
  const ready = useAppStore((s) => s.ready);
  const initError = useAppStore((s) => s.initError);
  const retry = useAppStore((s) => s.retry);
  const hasLocation = useAppStore((s) => s.state?.hasLocation ?? false);

  useEffect(() => {
    startClock();
    void useAppStore.getState().init();
    void useUpdateStore.getState().init();
  }, []);

  if (!ready) {
    return <Splash />;
  }

  if (initError) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="max-w-sm space-y-4 text-center">
          <p className="text-sm text-red-300">Couldn't start: {initError}</p>
          <Button onClick={retry}>
            <RefreshCw className="h-4 w-4" aria-hidden /> Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!hasLocation) {
    // After setup the Today Tour explains what will ring (see useTour).
    return <SetupWizard />;
  }

  return <MainLayout />;
}

function Splash() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <img src={logo} alt="" className="h-14 w-14 animate-pulse rounded-2xl" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}

function MainLayout() {
  const [tab, setTab] = useState<Tab>("today");
  useTour(tab);
  // The tabs share one scrolling <main>, so each tab's scroll offset is kept
  // here; otherwise Settings opens halfway down after scrolling History.
  const mainRef = useRef<HTMLElement>(null);
  const scrollByTab = useRef<Partial<Record<Tab, number>>>({});
  const switchTab = (next: Tab) => {
    if (next === tab) return;
    scrollByTab.current[tab] = mainRef.current?.scrollTop ?? 0;
    setTab(next);
  };
  useLayoutEffect(() => {
    const main = mainRef.current;
    const content = main?.firstElementChild;
    if (!main || !content) return;
    const top = scrollByTab.current[tab] ?? 0;
    main.scrollTop = top;
    if (main.scrollTop >= top) return;
    // History loads its month after mounting: keep restoring as it grows.
    const observer = new ResizeObserver(() => {
      main.scrollTop = top;
      if (main.scrollTop >= top) observer.disconnect();
    });
    observer.observe(content);
    const stop = setTimeout(() => observer.disconnect(), 1000);
    return () => {
      observer.disconnect();
      clearTimeout(stop);
    };
  }, [tab]);
  const location = useAppStore((s) => s.state?.settings.location ?? null);
  const guide = useGuide();
  // Stable identity: Toast restarts its dismiss timer when the object changes.
  const guideToast = useMemo<ToastData | null>(
    () => (guide.error ? { kind: "error", message: guide.error } : null),
    [guide.error],
  );

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800/80 px-5">
        <div className="flex min-w-0 items-center gap-3">
          <img src={logo} alt="" className="h-8 w-8 rounded-lg" />
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-semibold text-slate-50">Prayer Times</p>
            {location && (
              <p className="truncate text-[12px] text-slate-400">
                {location.city}, {location.country}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Watch the video guide in a new window"
            disabled={guide.opening}
            aria-busy={guide.opening}
            onClick={() => void guide.open()}
            className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-50 disabled:cursor-progress disabled:hover:bg-transparent"
          >
            {guide.opening ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <CirclePlay className="h-3.5 w-3.5" aria-hidden />
            )}
            Guide
          </button>
          <nav aria-label="Main" className="flex items-center gap-0.5 rounded-lg bg-slate-900 p-0.5 ring-1 ring-slate-800">
            <TabButton active={tab === "today"} onClick={() => switchTab("today")}>
              <Clock className="h-3.5 w-3.5" aria-hidden /> Today
            </TabButton>
            <TabButton active={tab === "history"} onClick={() => switchTab("history")}>
              <CalendarDays className="h-3.5 w-3.5" aria-hidden /> History
            </TabButton>
            <TabButton active={tab === "settings"} onClick={() => switchTab("settings")}>
              <Settings className="h-3.5 w-3.5" aria-hidden /> Settings
            </TabButton>
          </nav>
        </div>
      </header>

      <UpdateBanner />

      {/* `relative` makes main the containing block of absolutely positioned
          descendants (Tailwind's `sr-only`), so its overflow clips them. Without
          it they escape to the document, which then scrolls too and leaves an
          empty gap under the app when the window is short. */}
      <main ref={mainRef} className="relative flex-1 overflow-y-auto px-5 pt-7 pb-5">
        <div className="mx-auto max-w-2xl">
          {/* Settings stays mounted so an unsaved draft survives tab switches. */}
          {tab === "today" && <TodayPage />}
          {tab === "history" && <HistoryPage />}
          <div hidden={tab !== "settings"}>
            <SettingsPage />
          </div>
        </div>
      </main>

      {guideToast && <Toast toast={guideToast} onDismiss={guide.clearError} />}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "flex h-7 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors",
        active ? "bg-slate-700/70 text-slate-50" : "text-slate-400 hover:text-slate-100",
      )}
    >
      {children}
    </button>
  );
}
