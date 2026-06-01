import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";
import { serializeCar } from "@/db/serialize";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await connectDb();
  const car = await Car.findById(id).lean();
  if (!car) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // Track view
  await Car.updateOne({ _id: id }, { $inc: { views: 1 } });
  return NextResponse.json({ car: serializeCar(car) });
}

const updateSchema = z.object({
  listingType: z.enum(["sale", "rent"]).optional(),
  status: z.enum(["active", "sold", "rented", "draft", "expired"]).optional(),
  title: z.string().min(2).optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  year: z.coerce.number().int().min(1950).max(2100).optional(),
  price: z.coerce.number().int().min(0).optional(),
  pricePerDay: z.coerce.number().int().min(0).optional(),
  bodyType: z.string().optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  mileageKm: z.coerce.number().int().optional(),
  engineCc: z.coerce.number().int().optional(),
  power: z.string().optional(),
  seatingCapacity: z.coerce.number().int().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  coverImage: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  await connectDb();
  const car = await Car.findById(id);
  if (!car) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (String(car.ownerId) !== String(user._id))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  Object.assign(car, parsed.data);
  await car.save();
  return NextResponse.json({ car: serializeCar(car.toObject()) });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await connectDb();
  const car = await Car.findById(id);
  if (!car) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (String(car.ownerId) !== String(user._id))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await car.deleteOne();
  return NextResponse.json({ ok: true });
}
