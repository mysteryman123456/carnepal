import Image from "next/image";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { serializeCar, type SerializedCar } from "@/db/serialize";
import ComparePicker from "./ComparePicker";

export const dynamic = "force-dynamic";

const SPEC_ROWS: Array<{ label: string; format: (c: SerializedCar) => string }> = [
  { label: "Brand", format: (c) => c.brand },
  { label: "Model", format: (c) => c.model },
  { label: "Year", format: (c) => String(c.year) },
  { label: "Body Type", format: (c) => c.bodyType ?? "—" },
  { label: "Fuel Type", format: (c) => c.fuelType ?? "—" },
  { label: "Transmission", format: (c) => c.transmission ?? "—" },
  { label: "Engine", format: (c) => (c.engineCc ? `${c.engineCc} cc` : "—") },
  { label: "Power", format: (c) => c.power ?? "—" },
  { label: "Mileage", format: (c) => (c.mileageKm ? `${c.mileageKm.toLocaleString()} km` : "—") },
  { label: "Seating Capacity", format: (c) => (c.seatingCapacity ? `${c.seatingCapacity} Seater` : "—") },
  { label: "Location", format: (c) => c.location ?? "—" },
];

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const { a, b } = await searchParams;
  await connectDb();

  const ids = [a, b].filter(Boolean) as string[];
  let cars: SerializedCar[] = [];
  if (ids.length > 0) {
    const rows = await Car.find({ _id: { $in: ids } }).lean();
    const lookup = new Map(rows.map((d: any) => [String(d._id), serializeCar(d)]));
    cars = ids.map((id) => lookup.get(id)).filter(Boolean) as SerializedCar[];
  }

  const left = a ? cars.find((c) => c.id === a) : undefined;
  const right = b ? cars.find((c) => c.id === b) : undefined;

  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Compare Cars</h1>
      <p className="max-w-xl text-sm text-gray-500">
        Pick a brand and a car for each side, then compare specs head-to-head.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { car: left, side: "a" as const, current: a, label: "Car A" },
          { car: right, side: "b" as const, current: b, label: "Car B" },
        ].map(({ car, side, current, label }) => (
          <div key={side} className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
            <div className="mt-3">
              <ComparePicker side={side} current={current} />
            </div>
            <div className="relative mx-auto mt-4 aspect-[4/3] w-full overflow-hidden rounded-md bg-gray-100">
              {car?.coverImage ? (
                <Image src={car.coverImage} alt={car.title} fill className="object-cover" sizes="40vw" />
              ) : (
                <div className="grid h-full place-items-center text-xs text-gray-400">No car selected</div>
              )}
            </div>
            {car ? (
              <>
                <h3 className="mt-3 text-center font-semibold">{car.title}</h3>
                <Link
                  href={car.listingType === "rent" ? `/rent/${car.id}` : `/buy/${car.id}`}
                  className="btn-outline mt-3 inline-flex w-full justify-center"
                >
                  View Details
                </Link>
              </>
            ) : null}
          </div>
        ))}
      </div>

      {left && right ? (
        <div className="card mt-8 overflow-hidden">
          <div className="bg-brand px-5 py-3 text-sm font-semibold text-white">⚙ Technical Specifications Comparison</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-50 text-left text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-5 py-3">Specification</th>
                  <th className="px-5 py-3">{left.brand} {left.model}</th>
                  <th className="px-5 py-3">{right.brand} {right.model}</th>
                </tr>
              </thead>
              <tbody>
                {SPEC_ROWS.map((row, idx) => (
                  <tr key={row.label} className={idx % 2 ? "bg-gray-50" : "bg-white"}>
                    <td className="px-5 py-3 text-gray-500">{row.label}</td>
                    <td className="px-5 py-3">{row.format(left)}</td>
                    <td className="px-5 py-3">{row.format(right)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={3} className="bg-brand-50 px-5 py-2 text-[11px] font-semibold uppercase text-brand">Pricing</td>
                </tr>
                <tr className="border-t">
                  <td className="px-5 py-3 text-gray-500">Price</td>
                  <td className="px-5 py-3">Rs. {left.price.toLocaleString()}{left.listingType === "rent" ? " / day" : ""}</td>
                  <td className="px-5 py-3">Rs. {right.price.toLocaleString()}{right.listingType === "rent" ? " / day" : ""}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card mt-8 grid place-items-center p-10 text-center text-sm text-gray-500">
          Select two cars above to see a side-by-side comparison.
        </div>
      )}
    </SiteShell>
  );
}
