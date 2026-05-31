import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";
import { serializeCar } from "@/db/serialize";

export async function GET(req: Request) {
  await connectDb();
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const brand = url.searchParams.get("brand");
  const minPrice = url.searchParams.get("minPrice");
  const maxPrice = url.searchParams.get("maxPrice");
  const location = url.searchParams.get("location");
  const featured = url.searchParams.get("featured");

  const filter: Record<string, unknown> = { status: "active" };
  if (type) filter.listingType = type;
  if (brand) filter.brand = new RegExp(brand, "i");
  if (location) filter.location = new RegExp(location, "i");
  if (featured) filter.featured = true;
  if (minPrice || maxPrice) {
    filter.price = {
      ...(minPrice ? { $gte: Number(minPrice) } : {}),
      ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
    };
  }

  const rows = await Car.find(filter).sort({ createdAt: -1 }).limit(60).lean();
  return NextResponse.json({ cars: rows.map(serializeCar) });
}

const createSchema = z.object({
  listingType: z.enum(["sale", "rent"]),
  title: z.string().min(2),
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.coerce.number().int().min(1950).max(2100),
  price: z.coerce.number().int().min(0),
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

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  await connectDb();
  const created = await Car.create({ ...parsed.data, ownerId: user._id });
  return NextResponse.json({ car: serializeCar(created.toObject()) }, { status: 201 });
}
