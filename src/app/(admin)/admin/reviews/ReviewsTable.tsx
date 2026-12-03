"use client";

import React, { useState } from "react";
import { Star, CheckCircle2, Trash2, Check, X, Loader2 } from "lucide-react";
import { moderateReview, deleteReview } from "@/actions/reviews";

interface ReviewsTableProps {
  initialReviews: any[];
}

export default function ReviewsTable({ initialReviews }: ReviewsTableProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleToggleApproval = async (id: string, currentStatus: boolean) => {
    setUpdatingId(id);
    try {
      const res = await moderateReview(id, !currentStatus);
      if (res.ok) {
        setReviews((prev) =>
          prev.map((r) => (r.id === id ? { ...r, isApproved: !currentStatus } : r))
        );
      } else {
        alert(res.error || "Failed to update review status");
      }
    } catch (e: any) {
      alert(e?.message || "Failed to update review");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    setDeletingId(id);
    try {
      const res = await deleteReview(id);
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      } else {
        alert(res.error || "Failed to delete review");
      }
    } catch (e: any) {
      alert(e?.message || "Error deleting review");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
      {reviews.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400">No reviews submitted yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Reviewer</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Comment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {reviews.map((rev) => (
                <tr key={rev.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-slate-900 max-w-xs">
                    {rev.product?.name || "Product"}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-800">{rev.customerName}</div>
                    {rev.customerEmail && (
                      <div className="text-[10px] text-slate-400">{rev.customerEmail}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 max-w-md text-slate-600 line-clamp-2">
                    {rev.comment}
                  </td>
                  <td className="py-3 px-4">
                    {rev.isApproved ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold text-[10px]">
                        <CheckCircle2 className="w-3 h-3" /> Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold text-[10px]">
                        Pending Approval
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleApproval(rev.id, rev.isApproved)}
                        disabled={updatingId === rev.id}
                        className={`p-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 ${
                          rev.isApproved
                            ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            : "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                        }`}
                        title={rev.isApproved ? "Unapprove Review" : "Approve Review"}
                      >
                        {updatingId === rev.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : rev.isApproved ? (
                          <X className="w-4 h-4" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        disabled={deletingId === rev.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        title="Delete Review"
                      >
                        {deletingId === rev.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

