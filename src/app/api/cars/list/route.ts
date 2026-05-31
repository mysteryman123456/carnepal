import { NextResponse } from "next/server";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";

// Lightweight endpoint for selectors (compare picker, etc.)
export async function GET(req: Request) {
  await connectDb();
  const url = new URL(req.url);
  const brand = url.searchParams.get("brand");
  const filter: Record<string, unknown> = { status: "active" };
  if (brand) filter.brand = new RegExp(`^${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  const rows = await Car.find(filter).select("title brand year coverImage").sort({ year: -1, title: 1 }).lean();
  return NextResponse.json({
    cars: rows.map((c: any) => ({
      id: String(c._id),
      title: c.title,
      brand: c.brand,
      year: c.year,
      coverImage: c.coverImage ?? null,
    })),
  });
}
