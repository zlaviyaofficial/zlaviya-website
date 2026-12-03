import React from "react";
import { getContactMessages } from "@/lib/data/reviews";
import MessagesClient from "./MessagesClient";

export default async function AdminMessagesPage() {
  const messages = await getContactMessages();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Customer Inquiries
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Messages and quotation requests submitted by visitors through the contact form.
        </p>
      </div>

      <MessagesClient initialMessages={messages} />
    </div>
  );
}
