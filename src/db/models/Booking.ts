import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const BookingSchema = new Schema(
  {
    carId: { type: Schema.Types.ObjectId, ref: "Car", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["test_drive", "rental"], required: true },
    pickupDate: Date,
    dropoffDate: Date,
    totalPrice: Number,
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export type BookingDoc = InferSchemaType<typeof BookingSchema> & { _id: mongoose.Types.ObjectId };

export const Booking: Model<BookingDoc> =
  (mongoose.models.Booking as Model<BookingDoc>) ||
  mongoose.model<BookingDoc>("Booking", BookingSchema);
