import Link from "next/link";
import Image from "next/image";
import type { SerializedCar } from "@/db/serialize";
import { formatNpr } from "@/lib/utils";

export default function CarCard({ car }: { car: SerializedCar }) {
  const isRent = car.listingType === "rent";
  const href = isRent ? `/rent/${car.id}` : `/buy/${car.id}`;
  return (
    <Link href={href} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        {car.coverImage ? (
          <Image
            src={car.coverImage}
            alt={car.title}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover transition group-hover:scale-105"
          />
        ) : null}
        {car.featured ? (
          <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            Featured
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="font-semibold">{car.title}</h3>
        <p className="mt-1 text-sm text-brand">
          {formatNpr(car.price)}
          {isRent ? <span className="text-gray-500"> / day</span> : null}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {[car.fuelType, car.transmission, car.mileageKm ? `${car.mileageKm.toLocaleString()} km` : car.location]
            .filter(Boolean)
            .join("  ·  ")}
        </p>
      </div>
    </Link>
  );
}
