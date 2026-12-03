"use client";

import React, { useState, useEffect } from "react";

interface CountdownTimerProps {
  initialDays?: number;
  initialHours?: number;
  initialMinutes?: number;
  initialSeconds?: number;
}

export default function CountdownTimer({
  initialDays = 7,
  initialHours = 14,
  initialMinutes = 28,
  initialSeconds = 52,
}: CountdownTimerProps) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: initialDays,
    hours: initialHours,
    minutes: initialMinutes,
    seconds: initialSeconds,
  });

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number) => String(num).padStart(2, "0");

  const units = [
    { label: "Day", value: formatNumber(timeLeft.days) },
    { label: "Hours", value: formatNumber(timeLeft.hours) },
    { label: "Mins", value: formatNumber(timeLeft.minutes) },
    { label: "Sec", value: formatNumber(timeLeft.seconds) },
  ];

  return (
      <div className="flex items-center gap-2 sm:gap-3" suppressHydrationWarning>
        {units.map((unit, idx) => (
          <React.Fragment key={unit.label}>
            <div className="flex flex-col items-center justify-center w-13 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-white shadow-inner">
                <span className="text-base sm:text-xl font-black tracking-tight leading-none" suppressHydrationWarning>
                  {mounted ? unit.value : formatNumber(idx === 0 ? initialDays : idx === 1 ? initialHours : idx === 2 ? initialMinutes : initialSeconds)}
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-300 font-semibold uppercase tracking-wider mt-1">
                  {unit.label}
                </span>
            </div>
            {idx < units.length - 1 && (
              <span className="text-white/40 font-bold text-sm sm:text-base">:</span>
            )}
          </React.Fragment>
        ))}
      </div>
      );
}

