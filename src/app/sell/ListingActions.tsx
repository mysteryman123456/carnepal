"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";

export default function ListingActions({
  carId,
  status,
}: {
  carId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onDelete() {
    if (!confirm("Delete this listing? This cannot be undone.")) return;
    startTransition(async () => {
      const res = await fetch(`/api/cars/${carId}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Failed to delete");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "draft" ? (
        <Link href={`/sell/${carId}/edit`} className="btn-outline px-3 py-1.5 text-xs">
          <Pencil size={12} className="mr-1" /> Continue Editing
        </Link>
      ) : (
        <>
          <Link href={`/buy/${carId}`} className="btn-outline px-3 py-1.5 text-xs">
            <Eye size={12} className="mr-1" /> View Details
          </Link>
          <Link href={`/sell/${carId}/edit`} className="btn-outline px-3 py-1.5 text-xs">
            <Pencil size={12} className="mr-1" /> Edit Listing
          </Link>
        </>
      )}
      <button
        onClick={onDelete}
        disabled={pending}
        className="rounded border border-red-200 p-1.5 text-red-500 hover:bg-red-50 disabled:opacity-50"
        aria-label="Delete listing"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
