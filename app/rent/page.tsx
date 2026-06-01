import SiteShell from "@/components/SiteShell";
import CarCard from "@/components/CarCard";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { serializeCar } from "@/db/serialize";

export const dynamic = "force-dynamic";

export default async function RentPage({
  searchParams,
}: {
  searchParams: Promise<{ location?: string; type?: string; q?: string }>;
}) {
  const sp = await searchParams;
  await connectDb();
  const filter: Record<string, unknown> = { listingType: "rent", status: "active" };
  if (sp.location) filter.location = new RegExp(sp.location, "i");
  if (sp.type && sp.type !== "All Types") filter.bodyType = sp.type;
  if (sp.q) filter.title = new RegExp(sp.q, "i");

  const list = (await Car.find(filter).sort({ createdAt: -1 }).lean()).map(serializeCar);

  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Rent Cars</h1>
      <p className="text-gray-500">Pick up the perfect ride for your next trip.</p>

      <form className="card mt-6 grid gap-3 p-5 md:grid-cols-5">
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">PICK-UP LOCATION</span>
          <input
            name="location"
            defaultValue={sp.location ?? ""}
            placeholder="Kathmandu"
            className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">SEARCH</span>
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Title contains..."
            className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">CAR TYPE</span>
          <select
            name="type"
            defaultValue={sp.type ?? "All Types"}
            className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          >
            {["All Types", "Sedan", "SUV", "Hatchback", "Coupe", "Compact SUV"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <div />
        <button className="btn-primary h-11 self-end">Search Cars</button>
      </form>

      <h2 className="mt-10 text-xl font-bold">Popular Cars for Rent</h2>
      <p className="text-xs text-gray-500">{list.length} cars found</p>
      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => <CarCard key={c.id} car={c} />)}
      </div>
    </SiteShell>
  );
}
