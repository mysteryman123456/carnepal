import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import CarCard from "@/components/CarCard";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { serializeCar } from "@/db/serialize";
import BuyFilters from "./BuyFilters";

export const dynamic = "force-dynamic";

const PRICE_RANGES: Record<string, { min: number; max: number }> = {
  any: { min: 0, max: Number.MAX_SAFE_INTEGER },
  "0-2500000": { min: 0, max: 2500000 },
  "2500000-5000000": { min: 2500000, max: 5000000 },
  "5000000-10000000": { min: 5000000, max: 10000000 },
  "10000000+": { min: 10000000, max: Number.MAX_SAFE_INTEGER },
};

export default async function BuyPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; location?: string; price?: string; q?: string }>;
}) {
  const sp = await searchParams;
  await connectDb();

  const filter: Record<string, unknown> = { listingType: "sale", status: "active" };
  if (sp.brand && sp.brand !== "All Brands") {
    // Case-insensitive exact match so "audi" finds "Audi", but "Hyundai" doesn't match "Toyota".
    filter.brand = new RegExp(`^${escapeRegex(sp.brand)}$`, "i");
  }
  if (sp.location && sp.location !== "All") {
    filter.location = new RegExp(escapeRegex(sp.location), "i");
  }
  if (sp.q && sp.q.trim()) {
    filter.title = new RegExp(escapeRegex(sp.q.trim()), "i");
  }
  if (sp.price && sp.price !== "any" && PRICE_RANGES[sp.price]) {
    const { min, max } = PRICE_RANGES[sp.price];
    filter.price = { $gte: min, $lte: max };
  }

  const list = (await Car.find(filter).sort({ createdAt: -1 }).lean()).map(serializeCar);
  const hasFilters = Boolean(
    (sp.brand && sp.brand !== "All Brands") ||
      (sp.location && sp.location !== "All") ||
      (sp.q && sp.q.trim()) ||
      (sp.price && sp.price !== "any")
  );

  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Buy Cars</h1>
      <p className="text-gray-500">Find the perfect car that fits your budget.</p>

      <BuyFilters initial={sp} />

      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-gray-500">{list.length} cars found</p>
        {hasFilters ? (
          <Link href="/buy" className="text-xs font-medium text-brand hover:underline">
            Clear all filters
          </Link>
        ) : null}
      </div>

      {list.length === 0 ? (
        <div className="card mt-4 grid place-items-center p-12 text-center">
          <h3 className="text-lg font-semibold">No cars match your filters</h3>
          <p className="mt-1 text-sm text-gray-500">Try widening the search or clearing filters.</p>
          <Link href="/buy" className="btn-outline mt-4">Reset</Link>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => <CarCard key={c.id} car={c} />)}
        </div>
      )}
    </SiteShell>
  );
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
