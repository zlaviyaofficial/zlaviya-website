"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function ProgressTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "loading" | "finishing">("idle");
  const [progress, setProgress] = useState(0);
  const [showPill, setShowPill] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pillTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastRouteRef = useRef("");

  const currentRoute = `${pathname}?${searchParams?.toString() || ""}`;

  // Complete progress whenever route changes
  useEffect(() => {
    if (lastRouteRef.current && lastRouteRef.current !== currentRoute && status === "loading") {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
      setProgress(100);
      setStatus("finishing");
      setShowPill(false);

      const doneTimeout = setTimeout(() => {
        setStatus("idle");
        setProgress(0);
      }, 220);

      lastRouteRef.current = currentRoute;
      return () => clearTimeout(doneTimeout);
    }
    lastRouteRef.current = currentRoute;
  }, [currentRoute, status]);

  useEffect(() => {
    const startLoading = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pillTimerRef.current) clearTimeout(pillTimerRef.current);

      setStatus("loading");
      setProgress(18);
      setShowPill(false);

      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return 90;
          const inc = prev < 50 ? 12 : prev < 75 ? 6 : 2;
          return Math.min(90, prev + inc);
        });
      }, 180);

      // Show clean indicator pill if transition takes >220ms
      pillTimerRef.current = setTimeout(() => {
        setShowPill(true);
      }, 220);

      // Failsafe cleanup in case navigation resolves silently on same URL
      setTimeout(() => {
        setStatus((curr) => {
          if (curr === "loading") {
            if (timerRef.current) clearInterval(timerRef.current);
            if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
            setShowPill(false);
            return "idle";
          }
          return curr;
        });
      }, 8000);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      const targetAttr = anchor.getAttribute("target");
      if (!href || targetAttr === "_blank" || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) {
        return;
      }

      // Skip if clicking exact same active path+query
      const url = new URL(href, window.location.origin);
      const nextRoute = `${url.pathname}?${url.searchParams.toString()}`;
      if (nextRoute === lastRouteRef.current) return;

      startLoading();
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
    };
  }, []);

  if (status === "idle") return null;

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-[9999] h-[3px] bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-blue-600 via-blue-500 to-[#d4f868] shadow-[0_0_10px_rgba(37,99,235,0.6)] transition-all duration-200 ease-out"
          style={{
            width: `${progress}%`,
            opacity: status === "finishing" ? 0 : 1,
          }}
        />
      </div>

      {showPill && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[9999] pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-950/90 backdrop-blur-md text-white text-xs font-bold shadow-xl border border-white/10">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-white/25 border-t-[#d4f868] animate-spin" />
            <span>Loading page...</span>
          </div>
        </div>
      )}
    </>
  );
}

export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <ProgressTracker />
    </Suspense>
  );
}
