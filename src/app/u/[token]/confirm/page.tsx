import { Button } from "@/components/ui/button";
import { unsubscribeSecret, verifyUnsubToken } from "@/lib/unsubscribe/token";
import { UnsubCard } from "../unsub-card";

export const metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

export default async function ConfirmPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!verifyUnsubToken(token, unsubscribeSecret())) {
    return (
      <UnsubCard title="This link isn't valid">
        Check that you opened the whole link from the email. If you still want to stop hearing from us, reply to the
        email and we will remove you.
      </UnsubCard>
    );
  }
  return (
    <UnsubCard
      title="Unsubscribe"
      action={
        <form method="post" action={`/u/${encodeURIComponent(token)}`}>
          <Button type="submit" variant="primary" className="w-full">
            Unsubscribe
          </Button>
        </form>
      }
    >
      Confirm and Vigor Launchpad will stop emailing you.
    </UnsubCard>
  );
}
