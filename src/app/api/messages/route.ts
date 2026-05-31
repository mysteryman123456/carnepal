import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDb } from "@/db/mongoose";
import { Message } from "@/db/models/Message";
import { Car } from "@/db/models/Car";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  carId: z.string().refine(mongoose.isValidObjectId, "Invalid car id"),
  body: z.string().min(1).max(2000),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  await connectDb();
  const car = await Car.findById(parsed.data.carId);
  if (!car) return NextResponse.json({ error: "Car not found" }, { status: 404 });

  if (String(car.ownerId) === String(user._id)) {
    return NextResponse.json({ error: "You cannot message yourself" }, { status: 400 });
  }

  await Message.create({
    carId: car._id,
    fromUserId: user._id,
    toUserId: car.ownerId,
    body: parsed.data.body,
  });
  await Car.updateOne({ _id: car._id }, { $inc: { messages: 1 } });

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDb();
  const inbox = await Message.find({ toUserId: user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("carId", "title coverImage")
    .populate("fromUserId", "fullName")
    .lean();
  return NextResponse.json({
    messages: inbox.map((m: any) => ({
      id: String(m._id),
      body: m.body,
      read: m.read,
      createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : String(m.createdAt),
      from: m.fromUserId ? { name: (m.fromUserId as any).fullName } : null,
      car: m.carId
        ? { id: String((m.carId as any)._id), title: (m.carId as any).title, coverImage: (m.carId as any).coverImage }
        : null,
    })),
  });
}
