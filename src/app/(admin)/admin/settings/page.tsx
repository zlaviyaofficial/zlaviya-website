import React from "react";
import { requireAdminOrManager } from "@/lib/auth-guards";
import { getStoreSettings } from "@/lib/data/settings";
import SettingsForm from "./SettingsForm";

export default async function AdminSettingsPage() {
  await requireAdminOrManager();
  const settings = await getStoreSettings();

  return <SettingsForm initialSettings={settings} />;
}
