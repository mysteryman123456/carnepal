import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDb } from "@/db/mongoose";
import { Review } from "@/db/models/Review";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  carId: z.string().refine(mongoose.isValidObjectId, "Invalid car id"),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  await connectDb();
  const car = await Car.findById(parsed.data.carId);
  if (!car) return NextResponse.json({ error: "Car not found" }, { status: 404 });

  await Review.create({
    carId: car._id,
    userId: user._id,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const carId = url.searchParams.get("carId");
  if (!carId || !mongoose.isValidObjectId(carId))
    return NextResponse.json({ error: "Invalid carId" }, { status: 400 });

  await connectDb();
  const list = await Review.find({ carId })
    .sort({ createdAt: -1 })
    .populate("userId", "fullName")
    .lean();
  return NextResponse.json({
    reviews: list.map((r: any) => ({
      id: String(r._id),
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
      user: r.userId ? { name: (r.userId as any).fullName } : null,
    })),
  });
}
