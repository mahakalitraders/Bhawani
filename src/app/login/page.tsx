"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  signInAction, mobileSignInAction, sendEmailOtpAction, verifyEmailOtpAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

const init: AuthActionState = {};
const inputCls = "mt-1.5 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100";
type Tab = "email" | "mobile" | "otp";

function LoginInner() {
  const [tab, setTab] = useState<Tab>("email");
  const params = useSearchParams();
  const next = params.get("next") ?? "/account";
  const errParam = params.get("error");
  const [emailState, emailAction, emailPending] = useActionState(signInAction, init);
  const [mobileState, mobileAction, mobilePending] = useActionState(mobileSignInAction, init);
  const [otpSendState, otpSendAction, otpSendPending] = useActionState(sendEmailOtpAction, init);
  const [otpVerifyState, otpVerifyAction, otpPending] = useActionState(verifyEmailOtpAction, init);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => { if (otpSendState.message) setOtpSent(true); }, [otpSendState.message]);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  useEffect(() => { if (otpSent) setCooldown(60); }, [otpSent]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "email", label: "Email + Password" },
    { id: "mobile", label: "Mobile + Password" },
    { id: "otp", label: "Email OTP" },
  ];

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">Sign in to Maharani Mart</h1>
        <p className="mt-1 text-sm text-ink-500">Choose any sign-in method — all link to the same account.</p>
        {errParam === "account_inactive" ? <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">This account is inactive. Please contact Maa Kali Enterprises.</p> : null}

        <div className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-ink-50 p-1" role="tablist" aria-label="Sign in methods">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={`rounded-xl px-1 py-2 text-[12px] font-bold sm:text-[13px] ${tab === t.id ? "bg-white text-brand-700 shadow-sm" : "text-ink-500 hover:text-ink-800"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "email" && (
          <form action={emailAction} className="mt-5 space-y-4">
            <input type="hidden" name="next" value={next} />
            <div><label htmlFor="em" className="text-sm font-semibold text-ink-800">Email address</label>
              <input id="em" name="email" type="email" required autoComplete="email" className={inputCls} /></div>
            <div><label htmlFor="pw" className="text-sm font-semibold text-ink-800">Password</label>
              <input id="pw" name="password" type="password" required minLength={6} autoComplete="current-password" className={inputCls} /></div>
            {emailState.error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{emailState.error}</p> : null}
            <Button type="submit" disabled={emailPending} className="w-full">{emailPending ? "Signing in…" : "Sign in with Email + Password"}</Button>
          </form>
        )}

        {tab === "mobile" && (
          <form action={mobileAction} className="mt-5 space-y-4">
            <input type="hidden" name="next" value={next} />
            <div><label htmlFor="mb" className="text-sm font-semibold text-ink-800">Registered mobile number</label>
              <input id="mb" name="mobile" type="tel" required pattern="[6-9][0-9]{9}" placeholder="10-digit Indian mobile" autoComplete="tel" className={inputCls} />
              <p className="mt-1 text-xs text-ink-400">Use the 10-digit mobile you registered with. No SMS OTP is sent.</p></div>
            <div><label htmlFor="mpw" className="text-sm font-semibold text-ink-800">Password</label>
              <input id="mpw" name="password" type="password" required minLength={6} autoComplete="current-password" className={inputCls} /></div>
            {mobileState.error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{mobileState.error}</p> : null}
            <Button type="submit" disabled={mobilePending} className="w-full">{mobilePending ? "Verifying…" : "Sign in with Mobile + Password"}</Button>
          </form>
        )}

        {tab === "otp" && (
          <div className="mt-5 space-y-4">
            {!otpSent ? (
              <form action={(fd) => { setOtpEmail(String(fd.get("email") ?? "")); otpSendAction(fd); }} className="space-y-4">
                <div><label htmlFor="oe" className="text-sm font-semibold text-ink-800">Registered email</label>
                  <input id="oe" name="email" type="email" required autoComplete="email" className={inputCls} /></div>
                {otpSendState.error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{otpSendState.error}</p> : null}
                <Button type="submit" disabled={otpSendPending} className="w-full">{otpSendPending ? "Sending code…" : "Send one-time code to email"}</Button>
              </form>
            ) : (
              <>
                {otpSendState.message ? <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">{otpSendState.message}</p> : null}
                <form action={otpVerifyAction} className="space-y-4">
                  <input type="hidden" name="next" value={next} />
                  <input name="email" type="hidden" value={otpEmail} />
                  <div><label htmlFor="tok" className="text-sm font-semibold text-ink-800">One-time code from email</label>
                    <input id="tok" name="token" required inputMode="numeric" autoComplete="one-time-code" placeholder="Enter code" className={inputCls} /></div>
                  {otpVerifyState.error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{otpVerifyState.error}</p> : null}
                  <Button type="submit" disabled={otpPending} className="w-full">{otpPending ? "Verifying…" : "Verify code & sign in"}</Button>
                </form>
                <button type="button" disabled={cooldown > 0}
                  onClick={() => { setOtpSent(false); setCooldown(0); }}
                  className="text-sm font-semibold text-brand-600 disabled:text-ink-400">
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend / use a different email"}
                </button>
              </>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-2 text-center text-sm text-ink-500">
          <Link href={ROUTES.forgotPassword} className="font-semibold text-brand-600 hover:text-brand-700">Forgot password?</Link>
          <span>New retailer? <Link href={ROUTES.register} className="font-semibold text-brand-600 hover:text-brand-700">Register</Link></span>
        </div>
        <p className="mt-4 text-xs leading-5 text-ink-400">Email verification is required after registration. Check your inbox/spam for verification and reset emails. Never share passwords or OTP codes.</p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-ink-500">Loading sign-in…</div>}><LoginInner /></Suspense>;
}
