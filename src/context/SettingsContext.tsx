"use client";

import React, { createContext, useContext } from "react";
import type { StoreSettingsMap } from "@/lib/data/settings";
import type { SiteContentMap } from "@/lib/data/content";

interface SettingsContextValue {
  settings: StoreSettingsMap;
  content: SiteContentMap;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: {},
  content: {},
});

export function SettingsProvider({
  children,
  settings,
  content = {},
}: {
  children: React.ReactNode;
  settings: StoreSettingsMap;
  content?: SiteContentMap;
}) {
  return (
    <SettingsContext.Provider value={{ settings, content }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}

