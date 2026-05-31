"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDb } from "@/db/mongoose";
import { User } from "@/db/models/User";
import { setSessionCookie, signSession } from "@/lib/auth";

const schema = z
  .object({
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().email("Valid email required"),
    phone: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type SignupState = { error?: string };

export async function signupAction(_: SignupState, formData: FormData): Promise<SignupState> {
  const parsed = schema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  await connectDb();
  const { fullName, email, phone, password } = parsed.data;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return { error: "Email already in use" };

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    phone: phone || null,
    passwordHash,
  });

  const token = await signSession({
    sub: String(user._id),
    email: user.email,
    name: user.fullName,
  });
  await setSessionCookie(token);
  redirect("/");
}
