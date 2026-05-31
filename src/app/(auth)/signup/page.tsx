"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signupAction, type SignupState } from "./actions";

const initial: SignupState = {};

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signupAction, initial);
  return (
    <div>
      <h1 className="text-center font-serif text-3xl">Welcome</h1>
      <form action={formAction} className="mt-8 space-y-5">
        <input className="input" name="fullName" placeholder="Full Name" />
        <input className="input" name="email" type="email" placeholder="Email" />
        <input className="input" name="phone" placeholder="Mobile No" />
        <input className="input" name="password" type="password" placeholder="Password" />
        <input className="input" name="confirmPassword" type="password" placeholder="Confirm Password" />
        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        <button className="btn-primary w-full" disabled={pending} type="submit">
          {pending ? "Creating..." : "Create Account"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-gray-500">
        Already have an account? <Link href="/login" className="font-semibold text-brand">Login</Link>
      </p>
    </div>
  );
}
