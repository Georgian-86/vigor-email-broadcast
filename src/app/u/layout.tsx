import type { Metadata } from "next";

// Public pages seen by prospects: no internal-tool branding, no indexing.
export const metadata: Metadata = {
  title: { absolute: "Unsubscribe · Vigor Launchpad" },
  description: null,
  robots: { index: false, follow: false },
};

export default function UnsubscribeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
