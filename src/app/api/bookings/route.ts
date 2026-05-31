import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDb } from "@/db/mongoose";
import { Booking } from "@/db/models/Booking";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  carId: z.string().refine(mongoose.isValidObjectId, "Invalid car id"),
  type: z.enum(["test_drive", "rental"]),
  pickupDate: z.string().optional(),
  dropoffDate: z.string().optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  await connectDb();
  const car = await Car.findById(parsed.data.carId);
  if (!car) return NextResponse.json({ error: "Car not found" }, { status: 404 });

  let totalPrice: number | undefined;
  if (parsed.data.type === "rental" && parsed.data.pickupDate && parsed.data.dropoffDate) {
    const days =
      (new Date(parsed.data.dropoffDate).getTime() - new Date(parsed.data.pickupDate).getTime()) /
      (1000 * 60 * 60 * 24);
    totalPrice = Math.max(1, Math.ceil(days)) * (car.pricePerDay || car.price);
  }

  const booking = await Booking.create({
    carId: car._id,
    userId: user._id,
    type: parsed.data.type,
    pickupDate: parsed.data.pickupDate ? new Date(parsed.data.pickupDate) : undefined,
    dropoffDate: parsed.data.dropoffDate ? new Date(parsed.data.dropoffDate) : undefined,
    totalPrice,
  });
  return NextResponse.json({ booking: { id: String(booking._id), totalPrice, status: booking.status } }, { status: 201 });
}
