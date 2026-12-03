"use client";

import React, { useState } from "react";
import { Star, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { submitReview } from "@/actions/reviews";

export default function ReviewForm({ productId }: { productId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [customerName, setCustomerName] = useState("");
  const [comment, setComment] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const result = await submitReview({
      productId,
      customerName,
      rating,
      comment,
      website_url: honeypot,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error);
    } else {
      setSuccess(result.data.message);
      setComment("");
      setCustomerName("");
      setTimeout(() => setIsOpen(false), 3000);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="px-5 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs border border-blue-200 transition-colors"
      >
        Write a Review
      </button>
    );
  }

  return (
    <div className="bg-slate-50 border border-slate-200/80 p-6 rounded-2xl space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <h3 className="font-bold text-slate-800 text-sm">Write a Customer Review</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
        >
          Cancel
        </button>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Honeypot field (hidden from real users) */}
        <input
          type="text"
          name="website_url"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-700">Rating:</label>
          <div className="flex gap-1 text-amber-400">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1 hover:scale-110 transition-transform"
              >
                <Star
                  className={`w-5 h-5 ${
                    star <= rating ? "fill-current" : "text-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-600">{rating} of 5 Stars</span>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. Tariq Shah"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Your Review *</label>
          <textarea
            required
            rows={3}
            placeholder="Share your experience with product performance, cooling/heating, warranty packaging..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? "Submitting..." : "Submit for Moderation"}</span>
        </button>
      </form>
    </div>
  );
}

