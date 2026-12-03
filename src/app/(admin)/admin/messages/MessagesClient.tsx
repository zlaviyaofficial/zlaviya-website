"use client";

import React, { useState } from "react";
import { MessageSquare, Phone, Mail, Clock, MessageCircle, Check, Loader2 } from "lucide-react";
import { markMessageRead } from "@/actions/contact";

interface MessagesClientProps {
  initialMessages: any[];
}

export default function MessagesClient({ initialMessages }: MessagesClientProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const handleMarkRead = async (id: string) => {
    setMarkingId(id);
    try {
      const res = await markMessageRead(id);
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, isRead: true, is_read: true } : m))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
      {messages.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400">No customer messages received yet.</div>
      ) : (
        <div className="divide-y divide-slate-100">
          {messages.map((msg) => {
            const cleanPhone = msg.phone ? msg.phone.replace(/[^0-9]/g, "") : "";
            const whatsappUrl = cleanPhone
              ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                  `Hello ${msg.name}, this is Zlaviya Store replying to your message regarding "${msg.subject}".`
                )}`
              : null;

            return (
              <div key={msg.id} className="py-4 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900 text-sm">{msg.name}</span>
                    <span className="text-slate-400 text-xs">•</span>
                    <span className="font-semibold text-blue-600 text-xs">{msg.subject}</span>
                    {msg.isRead || msg.is_read ? (
                      <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                        Read
                      </span>
                    ) : (
                      <span className="text-[10px] text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full font-bold">
                        New
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(msg.createdAt).toLocaleDateString()} at{" "}
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>

                    {(!msg.isRead && !msg.is_read) && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(msg.id)}
                        disabled={markingId === msg.id}
                        className="text-[11px] text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-2 py-1 rounded-lg font-bold transition-colors flex items-center gap-1"
                        title="Mark as read"
                      >
                        {markingId === msg.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3 h-3" />
                        )}
                        <span>Mark read</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {msg.message}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                  <a
                    href={`mailto:${msg.email}`}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-800"
                  >
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    <span>{msg.email}</span>
                  </a>

                  {msg.phone && (
                    <a
                      href={`tel:${msg.phone.replace(/[^0-9+]/g, "")}`}
                      className="flex items-center gap-1 text-slate-500 hover:text-slate-800"
                    >
                      <Phone className="w-3.5 h-3.5 text-blue-600" />
                      <span>{msg.phone}</span>
                    </a>
                  )}

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Reply on WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

