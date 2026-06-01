import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";
import { serializeCar, type SerializedCar } from "@/db/serialize";
import { formatNpr } from "@/lib/utils";
import ListingActions from "./ListingActions";

export const dynamic = "force-dynamic";

const TABS: Array<{ key: string; label: string; status?: string }> = [
  { key: "all", label: "All Listings" },
  { key: "active", label: "Active", status: "active" },
  { key: "sold", label: "Sold", status: "sold" },
  { key: "rented", label: "Rented", status: "rented" },
  { key: "draft", label: "Draft", status: "draft" },
  { key: "expired", label: "Expired", status: "expired" },
];

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { tab = "all" } = await searchParams;

  await connectDb();
  const all = (await Car.find({ ownerId: user._id }).sort({ createdAt: -1 }).lean()).map(serializeCar);
  const counts: Record<string, number> = { all: all.length };
  for (const t of TABS) if (t.status) counts[t.key] = all.filter((c) => c.status === t.status).length;

  const visible: SerializedCar[] =
    tab === "all" ? all : all.filter((c) => c.status === TABS.find((t) => t.key === tab)?.status);

  return (
    <SiteShell>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Listings</h1>
          <p className="text-gray-500">Manage all your car listings in one place.</p>
        </div>
        <Link href="/sell/new" className="btn-primary">
          <Plus size={16} className="mr-2" /> List Another Car
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-6 border-b text-sm">
        {TABS.map((t) => {
          const count = counts[t.key] ?? 0;
          const active = tab === t.key;
          return (
            <Link
              key={t.key}
              href={`/sell?tab=${t.key}`}
              className={`-mb-px border-b-2 pb-3 ${
                active ? "border-brand text-brand" : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {t.label}({count})
            </Link>
          );
        })}
      </div>

      <div className="mt-6 space-y-4">
        {visible.length === 0 ? (
          <div className="grid place-items-center py-20 text-center">
            <h3 className="text-2xl font-semibold">Nothing here yet</h3>
            <p className="mt-2 max-w-sm text-sm text-gray-500">
              Listings in this state will show up here. Use the button above to publish a new car.
            </p>
          </div>
        ) : (
          visible.map((c) => <ListingRow key={c.id} car={c} />)
        )}
      </div>
    </SiteShell>
  );
}

function ListingRow({ car }: { car: SerializedCar }) {
  return (
    <div className="card flex flex-col items-stretch gap-4 p-4 sm:flex-row">
      <div className="relative h-32 w-full overflow-hidden rounded-md bg-gray-100 sm:w-44">
        {car.coverImage ? (
          <Image src={car.coverImage} alt={car.title} fill className="object-cover" sizes="200px" />
        ) : null}
        {car.status === "draft" ? (
          <span className="absolute left-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">Draft</span>
        ) : null}
      </div>
      <div className="flex flex-1 items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{car.title}</h3>
          <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-gray-500">
            {[car.bodyType, car.fuelType, car.transmission, car.mileageKm ? `${car.mileageKm.toLocaleString()} km` : null]
              .filter(Boolean)
              .map((t) => (
                <span key={t as string} className="rounded bg-gray-100 px-2 py-1">{t}</span>
              ))}
          </div>
          <div className="mt-2 text-sm">
            <div className="text-lg font-bold">{formatNpr(car.price)}</div>
            <span className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${
              car.status === "active" ? "bg-emerald-100 text-emerald-700" :
              car.status === "draft" ? "bg-amber-100 text-amber-700" :
              "bg-gray-100 text-gray-700"
            }`}>
              {car.status === "active" ? "✓ Active" : car.status === "draft" ? "Incomplete" : car.status}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end text-xs text-gray-500">
          <div>Views {car.views}</div>
          <div>Messages {car.messages}</div>
          <div className="mt-3">
            <ListingActions carId={car.id} status={car.status} />
          </div>
        </div>
      </div>
    </div>
  );
}
