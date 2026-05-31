"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { name: string } | null;
};

export default function Reviews({ carId, loggedIn }: { carId: string; loggedIn: boolean }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/reviews?carId=${carId}`);
    const j = await res.json();
    setReviews(j.reviews ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [carId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId, rating, comment }),
    });
    setPending(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return setError(j.error ?? "Could not save review");
    }
    setComment("");
    setRating(5);
    load();
  }

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="card mt-6 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Reviews</h2>
        <div className="text-sm text-gray-500">
          {reviews.length > 0 ? (
            <>★ {avg.toFixed(1)} ({reviews.length})</>
          ) : (
            "No reviews yet"
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="text-sm text-gray-400">Loading...</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-gray-500">Be the first to review.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="rounded-md bg-gray-50 p-3">
              <div className="flex items-center justify-between text-xs">
                <div className="font-semibold">{r.user?.name ?? "Anonymous"}</div>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} fill={i < Math.round(r.rating) ? "currentColor" : "none"} />
                  ))}
                </div>
              </div>
              {r.comment ? <p className="mt-1 text-sm text-gray-700">{r.comment}</p> : null}
              <div className="mt-1 text-[11px] text-gray-400">
                {new Date(r.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>

      {loggedIn ? (
        <form onSubmit={submit} className="mt-5 border-t pt-5 text-sm">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className="text-amber-500"
              >
                <Star size={20} fill={n <= rating ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Share your experience..."
            className="mt-2 w-full rounded-md border border-gray-200 px-3 py-2"
          />
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <button className="btn-primary mt-2" disabled={pending}>
            {pending ? "Posting..." : "Post Review"}
          </button>
        </form>
      ) : (
        <p className="mt-5 border-t pt-5 text-xs text-gray-500">
          Log in to leave a review.
        </p>
      )}
    </div>
  );
}
