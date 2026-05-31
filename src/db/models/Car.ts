import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CarSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    listingType: { type: String, enum: ["sale", "rent"], required: true, index: true },
    status: {
      type: String,
      enum: ["active", "sold", "rented", "draft", "expired"],
      default: "active",
      index: true,
    },
    title: { type: String, required: true },
    brand: { type: String, required: true, index: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    bodyType: String,
    fuelType: String,
    transmission: String,
    mileageKm: Number,
    engineCc: Number,
    power: String,
    seatingCapacity: Number,
    location: { type: String, index: true },
    price: { type: Number, required: true, index: true },
    pricePerDay: Number,
    description: String,
    coverImage: String,
    images: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0 },
    messages: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type CarDoc = InferSchemaType<typeof CarSchema> & { _id: mongoose.Types.ObjectId };

export const Car: Model<CarDoc> =
  (mongoose.models.Car as Model<CarDoc>) ||
  mongoose.model<CarDoc>("Car", CarSchema);
