import { BRAND } from "@/lib/constants";
export const metadata={title:"Help"};
export default function Page(){
 return <div className="mx-auto max-w-3xl px-4 py-8"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Help &amp; support</h1>
 <div className="mt-6 space-y-4 text-sm leading-6 text-ink-700">
  <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><h2 className="font-bold text-ink-900">Getting started</h2><ol className="mt-2 list-decimal space-y-1 pl-5"><li>Register your shop and verify your email.</li><li>Complete onboarding (address, GSTIN if applicable, KYC).</li><li>Wait for admin approval — pending accounts cannot place wholesale orders.</li><li>Browse, add to cart, and checkout with Cash on Delivery.</li></ol></section>
  <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><h2 className="font-bold text-ink-900">Sign-in help</h2><p className="mt-2">Use Email + Password, Mobile + Password (your registered number — no SMS OTP), or Email OTP. Check spam for verification/reset emails. Contact details are configured by {BRAND.legalName} in Business Settings.</p></section>
  <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><h2 className="font-bold text-ink-900">Orders, COD &amp; returns</h2><p className="mt-2">Payment is Cash on Delivery only (credit only if enabled by admin for your shop). Track orders under My Orders; raise a return request there with a reason. GST invoices appear under My Orders once issued.</p></section>
  <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><h2 className="font-bold text-ink-900">Missing a product?</h2><p className="mt-2">Use Product Requests from your account — the owner reviews each request.</p></section>
 </div></div>;
}
