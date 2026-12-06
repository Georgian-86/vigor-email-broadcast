import { UnsubCard } from "../unsub-card";

export const metadata = { title: "Unsubscribed", robots: { index: false, follow: false } };

export default function DonePage() {
  return (
    <UnsubCard title="You're unsubscribed">
      You won&rsquo;t hear from Vigor Launchpad again.
    </UnsubCard>
  );
}
