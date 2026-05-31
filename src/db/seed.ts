import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./models/User";
import { Car } from "./models/Car";
import { Booking } from "./models/Booking";
import { Review } from "./models/Review";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(uri);
  console.log("Connected. Seeding...");

  await Promise.all([
    User.deleteMany({}),
    Car.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("password123", 10);
  const [seller] = await User.create([
    { fullName: "Aashish Poudel", email: "aashish@example.com", phone: "+977-9800000000", passwordHash },
    { fullName: "Demo User", email: "demo@example.com", phone: "+977-9811111111", passwordHash },
  ]);

  await Car.create([
    {
      ownerId: seller._id,
      listingType: "sale",
      title: "2025 Audi RS5",
      brand: "Audi", model: "RS5", year: 2025,
      bodyType: "Sedan", fuelType: "Petrol", transmission: "Automatic",
      mileageKm: 0, engineCc: 2900, power: "444 hp", seatingCapacity: 5,
      location: "Kathmandu", price: 28000000,
      description: "High-performance sedan in pristine condition.",
      coverImage: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200",
      featured: true,
    },
    {
      ownerId: seller._id, listingType: "sale",
      title: "Kia Seltos 2022", brand: "Kia", model: "Seltos", year: 2022,
      bodyType: "SUV", fuelType: "Diesel", transmission: "Automatic",
      mileageKm: 13000, engineCc: 1497, power: "113 bhp", seatingCapacity: 5,
      location: "Kathmandu", price: 4890000,
      description: "Well-maintained SUV with full service history.",
      coverImage: "https://images.unsplash.com/photo-1612825173281-9a193378527e?w=1200",
      featured: true,
    },
    {
      ownerId: seller._id, listingType: "sale",
      title: "Suzuki Swift 2021", brand: "Suzuki", model: "Swift", year: 2021,
      bodyType: "Hatchback", fuelType: "Petrol", transmission: "Manual",
      mileageKm: 18000, location: "Kathmandu", price: 2500000,
      coverImage: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=1200",
      featured: true,
    },
    {
      ownerId: seller._id, listingType: "sale",
      title: "Toyota Creta 2022", brand: "Toyota", model: "Creta", year: 2022,
      bodyType: "SUV", fuelType: "Petrol", transmission: "Automatic",
      mileageKm: 15000, location: "Kathmandu", price: 4550000,
      coverImage: "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200",
      featured: true,
    },
    {
      ownerId: seller._id, listingType: "sale",
      title: "911 Carrera S", brand: "Porsche", model: "911 Carrera S", year: 2023,
      bodyType: "Coupe", fuelType: "Petrol", transmission: "PDK",
      mileageKm: 5000, engineCc: 3000, power: "473 hp", seatingCapacity: 4,
      location: "Kathmandu", price: 14250000,
      description: "Iconic sports car. Twin-turbo flat-six. 8-speed PDK. Pristine.",
      coverImage: "https://images.unsplash.com/photo-1611821064430-0d40291d0f0b?w=1200",
      featured: true,
    },
    {
      ownerId: seller._id, listingType: "rent",
      title: "Audi RS 5", brand: "Audi", model: "RS 5", year: 2024,
      bodyType: "Sedan", fuelType: "Petrol", transmission: "Automatic",
      seatingCapacity: 5, location: "Kathmandu, Bagmati",
      price: 2500, pricePerDay: 2500,
      description: "Hall of Fame's flagship high-performance rental, recently launched.",
      coverImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200",
      featured: true,
    },
    {
      ownerId: seller._id, listingType: "rent",
      title: "2024 Audi RS4", brand: "Audi", model: "RS4", year: 2024,
      fuelType: "Petrol", transmission: "Automatic",
      location: "Kathmandu", price: 2800, pricePerDay: 2800,
      coverImage: "https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200",
    },
    {
      ownerId: seller._id, listingType: "rent",
      title: "Suzuki Swift 2021", brand: "Suzuki", model: "Swift", year: 2021,
      fuelType: "Petrol", transmission: "Manual",
      location: "Kathmandu", price: 2700, pricePerDay: 2700,
      coverImage: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=1200",
    },
    {
      ownerId: seller._id, listingType: "sale",
      title: "Hyundai Creta 2022", brand: "Hyundai", model: "Creta", year: 2022,
      bodyType: "SUV", fuelType: "Petrol", transmission: "Automatic",
      mileageKm: 15000, location: "Kathmandu", price: 4250000,
      views: 152, messages: 5,
      coverImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200",
    },
    {
      ownerId: seller._id, listingType: "sale", status: "draft",
      title: "Maruti Suzuki Brezza 2021", brand: "Maruti Suzuki", model: "Brezza", year: 2021,
      bodyType: "Compact SUV", fuelType: "Petrol", transmission: "Manual",
      mileageKm: 38000, location: "Kathmandu", price: 4250000,
      coverImage: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=1200",
    },
  ]);

  console.log("Seed complete.");
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
