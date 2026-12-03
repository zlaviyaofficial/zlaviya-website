import "server-only";
import * as fs from "node:fs";
import * as path from "node:path";
import { createClient } from "./supabase/server";

export interface CustomStaffMember {
  id: string;
  fullName: string;
  email: string;
  password: string;
  roleTitle: string;
  permissions: string[];
  createdAt: string;
}

const LOCAL_STAFF_FILE = path.join(process.cwd(), ".zlaviya-staff.json");

function readLocalStaff(): CustomStaffMember[] {
  try {
    if (fs.existsSync(LOCAL_STAFF_FILE)) {
      const raw = fs.readFileSync(LOCAL_STAFF_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore read errors
  }
  return [];
}

function writeLocalStaff(staff: CustomStaffMember[]) {
  try {
    fs.writeFileSync(LOCAL_STAFF_FILE, JSON.stringify(staff, null, 2), "utf-8");
  } catch {
    // ignore write errors on read-only fs
  }
}

const hasSupabase = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return Boolean(url && !url.includes("placeholder") && !url.includes("your-project"));
};

export async function getCustomStaffList(): Promise<CustomStaffMember[]> {
  if (hasSupabase()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("store_settings")
        .select("value")
        .eq("key", "custom_staff_roles")
        .single();

      if (!error && data && Array.isArray(data.value)) {
        return data.value as CustomStaffMember[];
      }
    } catch {
      // fallback to local file
    }
  }
  return readLocalStaff();
}

export async function saveCustomStaffList(staff: CustomStaffMember[]): Promise<void> {
  writeLocalStaff(staff);
  if (hasSupabase()) {
    try {
      const supabase = await createClient();
      await supabase.from("store_settings").upsert(
        {
          key: "custom_staff_roles",
          value: staff,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    } catch {
      // local file already saved
    }
  }
}
