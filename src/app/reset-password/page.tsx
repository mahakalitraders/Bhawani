"use client";
import { useActionState } from "react";
import Link from "next/link";
import { updatePasswordAction, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
const init: AuthActionState = {};
export default function ResetPasswordPage() {
  const [state, action, pending] = useActionState(updatePasswordAction, init);
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">Set a new password</h1>
        <p className="mt-1 text-sm text-ink-500">Open this page from the password-reset link in your email, then choose a new password (minimum 6 characters).</p>
        <form action={action} className="mt-6 space-y-4">
          <div><label htmlFor="pw" className="block text-sm font-semibold text-ink-800">New password</label>
            <input id="pw" name="password" type="password" required minLength={6} autoComplete="new-password" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
          {state.error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{state.error}</p> : null}
          <Button type="submit" disabled={pending} className="w-full">{pending ? "Updating…" : "Update password"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-500">Link expired? <Link href={ROUTES.forgotPassword} className="font-semibold text-brand-600">Request a new reset link</Link></p>
      </div>
    </div>
  );
}
