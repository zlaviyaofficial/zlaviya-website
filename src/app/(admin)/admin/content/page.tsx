import React from "react";
import { getSiteContent } from "@/lib/data/content";
import ContentEditorForm from "./ContentEditorForm";

export default async function AdminContentPage() {
  const content = await getSiteContent();

  return <ContentEditorForm initialContent={content} />;
}

