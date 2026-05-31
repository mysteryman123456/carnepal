import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import SiteShell from "@/components/SiteShell";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";
import { serializeCar } from "@/db/serialize";
import NewListingForm from "../../new/NewListingForm";

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await connectDb();
  const carDoc = await Car.findById(id).lean();
  if (!carDoc) notFound();
  if (String((carDoc as any).ownerId) !== String(user._id)) redirect("/sell");

  const car = serializeCar(carDoc);

  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Edit Listing</h1>
      <p className="text-gray-500">Update the details and save your changes.</p>
      <div className="card mt-6 max-w-3xl p-6">
        <NewListingForm
          mode="edit"
          initial={{
            id: car.id,
            listingType: car.listingType,
            status: car.status,
            title: car.title,
            brand: car.brand,
            model: car.model,
            year: car.year,
            price: car.price,
            pricePerDay: car.pricePerDay ?? undefined,
            bodyType: car.bodyType ?? undefined,
            fuelType: car.fuelType ?? undefined,
            transmission: car.transmission ?? undefined,
            mileageKm: car.mileageKm ?? undefined,
            engineCc: car.engineCc ?? undefined,
            power: car.power ?? undefined,
            seatingCapacity: car.seatingCapacity ?? undefined,
            location: car.location ?? undefined,
            description: car.description ?? undefined,
            coverImage: car.coverImage ?? undefined,
          }}
        />
      </div>
    </SiteShell>
  );
}
