import { MascotPageLoader } from "@/components/mascot/mascot-loader";

/**
 * Root route-level loading UI (shown during navigation / suspense).
 * Lightweight mascot loader — not a full-screen takeover (per UX guidance).
 * The full "Welcome to Maharani Mart" splash is handled by <AppSplash />.
 */
export default function Loading() {
  return <MascotPageLoader label="Loading Maharani Mart…" />;
}
