"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

const initialState: AuthActionState = {};

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(resetPasswordAction, initialState);

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">Reset password</h1>
        <p className="mt-1 text-sm text-ink-500">
          Enter your registered email address to receive a password reset link.
        </p>

        <form action={action} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-ink-800">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>

          {state.error ? (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
              {state.error}
            </p>
          ) : null}
          {state.message ? (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
              {state.message}
            </p>
          ) : null}

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Sending…" : "Send reset link"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          <Link href={ROUTES.login} className="font-semibold text-brand-600 hover:text-brand-700">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
