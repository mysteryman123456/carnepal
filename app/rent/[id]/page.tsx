import Image from "next/image";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { ShieldCheck, BadgeCheck, Phone } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { User } from "@/db/models/User";
import { formatNpr } from "@/lib/utils";
import { serializeCar, serializeUser } from "@/db/serialize";
import { getCurrentUser } from "@/lib/auth";
import RentBookingForm from "./RentBookingForm";
import MessageHostButton from "./MessageHostButton";
import Reviews from "@/components/Reviews";

export const dynamic = "force-dynamic";

export default async function RentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDb();
  const carDoc = await Car.findById(id).lean();
  if (!carDoc) notFound();
  Car.updateOne({ _id: id }, { $inc: { views: 1 } }).catch(() => {});
  const car = serializeCar(carDoc);
  const sellerDoc = await User.findById(car.ownerId).lean();
  const seller = sellerDoc ? serializeUser(sellerDoc) : null;
  const me = await getCurrentUser();
  const isOwner = !!me && String(me._id) === car.ownerId;
  const perDay = car.pricePerDay || car.price;

  return (
    <SiteShell>
      <p className="text-xs text-gray-500">Home / Rent Cars / {car.title}</p>
      <span className="mt-2 inline-block rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-amber-700">For Rent</span>
      <h1 className="mt-2 text-3xl font-bold">{car.title}</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100">
            {car.coverImage ? (
              <Image src={car.coverImage} alt={car.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 66vw" />
            ) : null}
          </div>

          <div className="card mt-6 p-6">
            <h2 className="text-lg font-semibold">About the car</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{car.description ?? "Premium rental, fully serviced."}</p>
            <h3 className="mt-5 text-sm font-semibold">Features</h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-600 sm:grid-cols-3">
              {["ABS", "AC", "Touch Screen", "Power Steering", "Power Windows", "Bluetooth", "Driver Airbag"].map((f) => (
                <div key={f} className="rounded bg-gray-50 px-3 py-2">{f}</div>
              ))}
            </div>
          </div>

          <Reviews carId={car.id} loggedIn={!!me} />
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <h3 className="text-base font-semibold">Book this car</h3>
            <p className="text-xs text-gray-500">Pickup and drop-off locations</p>
            <RentBookingForm
              carId={car.id}
              pricePerDay={perDay}
              location={car.location ?? "Kathmandu"}
              loggedIn={!!me}
              isOwner={isOwner}
            />
          </div>

          <div className="card p-5 text-xs text-gray-600">
            <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-emerald-600" /> Free Cancellation</div>
            <div className="mt-2 flex items-center gap-2"><BadgeCheck size={14} className="text-emerald-600" /> Security Deposit</div>
            <div className="mt-2 flex items-center gap-2"><Phone size={14} className="text-emerald-600" /> 24/7 Support</div>
          </div>

          {seller ? (
            <div className="card p-6">
              <div className="text-sm font-semibold">Host Details</div>
              <div className="mt-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-semibold text-white">
                  {seller.fullName.charAt(0)}
                </span>
                <div>
                  <div className="text-sm font-medium">{seller.fullName}</div>
                  {seller.phone ? <div className="text-xs text-gray-500">{seller.phone}</div> : null}
                </div>
              </div>
              {!isOwner ? (
                <MessageHostButton carId={car.id} hostName={seller.fullName} loggedIn={!!me} />
              ) : null}
              {seller.phone ? (
                <a href={`tel:${seller.phone}`} className="btn-outline mt-2 flex w-full items-center justify-center">
                  <Phone size={14} className="mr-2" /> Call Host
                </a>
              ) : null}
            </div>
          ) : null}

          <div className="text-xs text-gray-500">Per day: {formatNpr(perDay)}</div>
        </aside>
      </div>
    </SiteShell>
  );
}
