"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

const initialState: AuthActionState = {};

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">
          Retailer registration
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Apply for a Maharani Mart wholesale account. Email verification and admin approval are
          required before ordering.
        </p>

        <form action={action} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-ink-800">
                Owner full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              />
            </div>
            <div>
              <label htmlFor="mobile" className="block text-sm font-semibold text-ink-800">
                Mobile number
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                required
                pattern="[6-9][0-9]{9}"
                placeholder="10-digit Indian mobile"
                className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="businessName" className="block text-sm font-semibold text-ink-800">
              Shop / business name
            </label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              required
              className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-ink-800">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-ink-800">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>

          
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="gstin" className="block text-sm font-semibold text-ink-800">GSTIN (if applicable)</label>
              <input id="gstin" name="gstin" placeholder="Optional" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
            <div><label htmlFor="businessType" className="block text-sm font-semibold text-ink-800">Business type</label>
              <input id="businessType" name="businessType" placeholder="e.g. Kirana, General store" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
          </div>
          <div><label htmlFor="addressLine1" className="block text-sm font-semibold text-ink-800">Shop address</label>
            <input id="addressLine1" name="addressLine1" required placeholder="Shop no., street / market" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="city" className="block text-sm font-semibold text-ink-800">City</label>
              <input id="city" name="city" defaultValue="Gaya" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
            <div><label htmlFor="district" className="block text-sm font-semibold text-ink-800">District</label>
              <input id="district" name="district" defaultValue="Gaya" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
            <div><label htmlFor="stateF" className="block text-sm font-semibold text-ink-800">State</label>
              <input id="stateF" name="state" defaultValue="Bihar" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
            <div><label htmlFor="pincode" className="block text-sm font-semibold text-ink-800">PIN code</label>
              <input id="pincode" name="pincode" required pattern="[0-9]{6}" placeholder="6-digit PIN" className="mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" /></div>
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
            {pending ? "Submitting…" : "Create retailer account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          Already registered?{" "}
          <Link href={ROUTES.login} className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
