import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { SettingsProvider } from "@/context/SettingsContext";
import { getStoreSettings } from "@/lib/data/settings";
import { getSiteContent } from "@/lib/data/content";
import { getCategories } from "@/lib/data/categories";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, content, categories] = await Promise.all([
    getStoreSettings(),
    getSiteContent(),
    getCategories(),
  ]);

  return (
    <SettingsProvider settings={settings} content={content}>
      <Navbar categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <FloatingWhatsApp />
    </SettingsProvider>
  );
}
