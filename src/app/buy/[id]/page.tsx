import Image from "next/image";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { Phone, MessageSquare, ShieldCheck, BadgeCheck, MapPin } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { User } from "@/db/models/User";
import { formatNpr } from "@/lib/utils";
import { serializeCar, serializeUser } from "@/db/serialize";
import { getCurrentUser } from "@/lib/auth";
import BuyActions from "./BuyActions";
import Reviews from "@/components/Reviews";

export const dynamic = "force-dynamic";

export default async function BuyDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDb();
  const carDoc = await Car.findById(id).lean();
  if (!carDoc) notFound();
  // increment views (fire and forget)
  Car.updateOne({ _id: id }, { $inc: { views: 1 } }).catch(() => {});
  const car = serializeCar(carDoc);
  const sellerDoc = await User.findById(car.ownerId).lean();
  const seller = sellerDoc ? serializeUser(sellerDoc) : null;
  const me = await getCurrentUser();
  const isOwner = !!me && String(me._id) === car.ownerId;

  const images = car.images.length > 0 ? car.images : car.coverImage ? [car.coverImage] : [];

  return (
    <SiteShell>
      <p className="text-xs text-gray-500">Home / Buy Cars / {car.title}</p>
      <span className="mt-2 inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-emerald-700">For Sale</span>
      <h1 className="mt-2 text-3xl font-bold">{car.title}</h1>
      <div className="mt-1 text-sm text-amber-500">
        <span className="text-emerald-600">Verified</span> · {car.views} views
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100">
            {car.coverImage ? (
              <Image src={car.coverImage} alt={car.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 66vw" />
            ) : null}
          </div>
          {images.length > 1 ? (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {images.slice(0, 5).map((src, i) => (
                <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-md bg-gray-100">
                  <Image src={src} alt="" fill className="object-cover" sizes="20vw" />
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-8 grid grid-cols-3 gap-4 text-xs text-gray-600 sm:grid-cols-6">
            {["Navigation system", "Driver Airbag", "Bluetooth", "Power Windows", "Air Bag Sensor", "Power Steering"].map((f) => (
              <div key={f} className="rounded-lg bg-gray-50 px-3 py-2 text-center">{f}</div>
            ))}
          </div>

          <div className="card mt-8 p-6">
            <h2 className="text-lg font-semibold">About the car</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {car.description ?? "A pristine example with full service history."}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-4">
              <Spec label="Engine" value={car.engineCc ? `${car.engineCc} cc` : "—"} />
              <Spec label="Power" value={car.power ?? "—"} />
              <Spec label="Year" value={String(car.year)} />
              <Spec label="Transmission" value={car.transmission ?? "—"} />
              <Spec label="Fuel" value={car.fuelType ?? "—"} />
              <Spec label="Mileage" value={car.mileageKm ? `${car.mileageKm.toLocaleString()} km` : "—"} />
              <Spec label="Body" value={car.bodyType ?? "—"} />
              <Spec label="Seats" value={car.seatingCapacity ? String(car.seatingCapacity) : "—"} />
            </div>
          </div>

          <Reviews carId={car.id} loggedIn={!!me} />
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <div className="text-sm text-gray-500">Negotiable</div>
            <div className="text-3xl font-bold">{formatNpr(car.price)}</div>
            <div className="mt-5">
              <BuyActions
                carId={car.id}
                price={car.price}
                sellerName={seller?.fullName ?? "Seller"}
                sellerPhone={seller?.phone ?? null}
                isOwner={isOwner}
                loggedIn={!!me}
              />
            </div>
            <ul className="mt-5 space-y-2 text-xs text-gray-600">
              <li className="flex items-center gap-2"><BadgeCheck size={14} className="text-emerald-600" /> Hassle-Free Transfer Support</li>
              <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-emerald-600" /> 100% Verified Seller</li>
              <li className="flex items-center gap-2"><BadgeCheck size={14} className="text-emerald-600" /> 7 Day Money Back Guarantee</li>
            </ul>
          </div>

          {seller ? (
            <div className="card p-6">
              <div className="text-sm font-semibold">Seller Details</div>
              <div className="mt-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-semibold text-white">
                  {seller.fullName.charAt(0)}
                </span>
                <div>
                  <div className="text-sm font-medium">{seller.fullName}</div>
                  {seller.phone ? <div className="text-xs text-gray-500">{seller.phone}</div> : null}
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                {seller.phone ? (
                  <a href={`tel:${seller.phone}`} className="btn-outline flex-1"><Phone size={14} className="mr-2" /> Call</a>
                ) : null}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                <MapPin size={14} /> {car.location ?? "Kathmandu, Bagmati"}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </SiteShell>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-gray-400">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
