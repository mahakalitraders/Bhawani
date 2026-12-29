import { MaharaniMascot } from "./maharani-mascot";
import { Loader2 } from "lucide-react";

/**
 * Order processing overlay — Maharani holding a parcel while the order is
 * submitted to the server. Rendered while the place-order action is pending.
 *
 * NOTE: Duplicate submission is prevented by the server-side idempotency key in
 * the cart page / place_order RPC — this overlay only reflects the real pending
 * state and never implies success before the backend confirms.
 */
export function OrderProcessingOverlay() {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-900/40 backdrop-blur-sm"
      role="status"
      aria-live="assertive"
    >
      <div className="mx-4 flex w-full max-w-sm flex-col items-center rounded-3xl bg-white px-6 py-8 text-center shadow-pop">
        <div className="h-28 w-28">
          <MaharaniMascot variant="holding-parcel" />
        </div>
        <p className="mt-3 font-display text-lg font-bold text-ink-900">
          Your order is being processed…
        </p>
        <p className="mt-1 text-sm text-ink-500">
          Please wait while Maharani confirms your wholesale order.
        </p>
        <Loader2 className="mt-4 h-5 w-5 text-brand-600 mm-spin" aria-hidden />
      </div>
    </div>
  );
}
