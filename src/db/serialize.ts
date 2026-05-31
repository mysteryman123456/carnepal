import type { CarDoc } from "./models/Car";
import type { UserDoc } from "./models/User";

export type SerializedCar = {
  id: string;
  ownerId: string;
  listingType: "sale" | "rent";
  status: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  bodyType?: string | null;
  fuelType?: string | null;
  transmission?: string | null;
  mileageKm?: number | null;
  engineCc?: number | null;
  power?: string | null;
  seatingCapacity?: number | null;
  location?: string | null;
  price: number;
  pricePerDay?: number | null;
  description?: string | null;
  coverImage?: string | null;
  images: string[];
  featured: boolean;
  views: number;
  messages: number;
  createdAt: string;
};

export function serializeCar(c: CarDoc | any): SerializedCar {
  return {
    id: String(c._id),
    ownerId: String(c.ownerId),
    listingType: c.listingType,
    status: c.status,
    title: c.title,
    brand: c.brand,
    model: c.model,
    year: c.year,
    bodyType: c.bodyType ?? null,
    fuelType: c.fuelType ?? null,
    transmission: c.transmission ?? null,
    mileageKm: c.mileageKm ?? null,
    engineCc: c.engineCc ?? null,
    power: c.power ?? null,
    seatingCapacity: c.seatingCapacity ?? null,
    location: c.location ?? null,
    price: c.price,
    pricePerDay: c.pricePerDay ?? null,
    description: c.description ?? null,
    coverImage: c.coverImage ?? null,
    images: Array.isArray(c.images) ? c.images : [],
    featured: !!c.featured,
    views: c.views ?? 0,
    messages: c.messages ?? 0,
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : String(c.createdAt ?? ""),
  };
}

export type SerializedUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
};

export function serializeUser(u: UserDoc | any): SerializedUser {
  return {
    id: String(u._id),
    fullName: u.fullName,
    email: u.email,
    phone: u.phone ?? null,
    avatarUrl: u.avatarUrl ?? null,
  };
}
