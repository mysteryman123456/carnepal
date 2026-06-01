"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatNpr } from "@/lib/utils";

export default function RentBookingForm({
  carId,
  pricePerDay,
  location,
  loggedIn,
  isOwner,
}: {
  carId: string;
  pricePerDay: number;
  location: string;
  loggedIn: boolean;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const days = useMemo(() => {
    if (!pickup || !dropoff) return 0;
    const ms = new Date(dropoff).getTime() - new Date(pickup).getTime();
    if (ms <= 0) return 0;
    return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
  }, [pickup, dropoff]);

  const subtotal = days * pricePerDay;
  const fees = days > 0 ? Math.round(pricePerDay * 0.05) : 0;
  const tax = days > 0 ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal + fees + tax;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (isOwner) {
      setError("You cannot book your own listing");
      return;
    }
    if (!loggedIn) {
      router.push("/login");
      return;
    }
    if (!pickup || !dropoff || days <= 0) {
      setError("Pick valid dates");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId, type: "rental", pickupDate: pickup, dropoffDate: dropoff }),
    });
    setSubmitting(false);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Could not create booking");
      return;
    }
    alert("Booking requested!");
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-3 text-sm">
      <div className="rounded-md border border-gray-200 px-3 py-2 text-xs text-gray-600">📍 {location}</div>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-[10px] uppercase text-gray-500">Pick-up Date</span>
          <input
            type="date"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-200 px-2 py-1.5"
          />
        </label>
        <label className="block">
          <span className="text-[10px] uppercase text-gray-500">Drop-off Date</span>
          <input
            type="date"
            value={dropoff}
            onChange={(e) => setDropoff(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-200 px-2 py-1.5"
          />
        </label>
      </div>

      <div className="rounded-md bg-gray-50 p-3 text-xs">
        <div className="flex justify-between text-gray-500">
          <span>Rental Details</span>
          <span>{days} {days === 1 ? "day" : "days"}</span>
        </div>
        <div className="mt-2 space-y-1">
          <Row label="Price per day" value={formatNpr(pricePerDay)} />
          <Row label={`Subtotal (${days} days)`} value={formatNpr(subtotal)} />
          <Row label="Service Fee" value={formatNpr(fees)} />
          <div className="mt-2 flex justify-between border-t pt-2 font-semibold">
            <span>Total</span>
            <span>{formatNpr(total)}</span>
          </div>
        </div>
      </div>

      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      <button className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Booking..." : "Continue to Book"}
      </button>
    </form>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-700">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
