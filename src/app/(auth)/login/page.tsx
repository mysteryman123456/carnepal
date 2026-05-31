"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  return (
    <div>
      <h1 className="text-center font-serif text-3xl">Welcome</h1>
      <form action={formAction} className="mt-8 space-y-5">
        <input className="input" name="email" placeholder="Email / Phone No" />
        <input className="input" name="password" type="password" placeholder="Password" />
        <div className="flex items-center justify-between text-xs text-gray-500">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="remember" className="h-4 w-4" /> Remember me
          </label>
          <a href="#" className="text-gray-700">Forgot Password?</a>
        </div>
        {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        <button className="btn-primary w-full" disabled={pending} type="submit">
          {pending ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-gray-500">
        Don&apos;t have an account? <Link href="/signup" className="font-semibold text-brand">Sign up</Link>
      </p>
    </div>
  );
}
