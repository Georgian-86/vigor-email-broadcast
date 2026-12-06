import { UnsubCard } from "../unsub-card";

export const metadata = { title: { absolute: "Unsubscribed · Vigor Launchpad" } };

export default function DonePage() {
  return (
    <UnsubCard title="You're unsubscribed">
      You won&rsquo;t hear from Vigor Launchpad again.
    </UnsubCard>
  );
}
