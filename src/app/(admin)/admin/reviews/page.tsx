import React from "react";
import { getAllReviews } from "@/lib/data/reviews";
import ReviewsTable from "./ReviewsTable";

export default async function AdminReviewsPage() {
  const reviews = await getAllReviews();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Product Reviews Moderation
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Approve or reject customer product reviews before they appear publicly.
        </p>
      </div>

      <ReviewsTable initialReviews={reviews} />
    </div>
  );
}
