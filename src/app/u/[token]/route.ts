import { unsubscribeSecret, verifyUnsubToken } from "@/lib/unsubscribe/token";
import { unsubscribe } from "@/lib/unsubscribe/unsubscribe";

type Ctx = { params: Promise<{ token: string }> };

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

// Relative Location: valid per RFC 9110 and immune to the proxy's internal origin.
const redirect = (path: string, status: 303 | 307) =>
  new Response(null, { status, headers: { location: path, "cache-control": "no-store" } });

/** Link scanners prefetch GETs, so this never changes state: it only sends people to the confirm page. */
export async function GET(_req: Request, { params }: Ctx): Promise<Response> {
  const { token } = await params;
  return redirect(`/u/${encodeURIComponent(token)}/confirm`, 307);
}

export async function POST(req: Request, { params }: Ctx): Promise<Response> {
  const { token } = await params;
  const email = verifyUnsubToken(token, unsubscribeSecret());
  if (!email) return text("This unsubscribe link is not valid.", 400);

  // RFC 8058: mail providers POST `List-Unsubscribe=One-Click` (multipart/form-data per the RFC,
  // urlencoded in practice) with no cookies or JavaScript.
  const type = (req.headers.get("content-type") ?? "").toLowerCase();
  const isForm = type.startsWith("application/x-www-form-urlencoded") || type.startsWith("multipart/form-data");
  const form = isForm ? await req.formData().catch(() => null) : null;
  const oneClick = form?.get("List-Unsubscribe") === "One-Click";

  if (oneClick) {
    await unsubscribe(email, "one_click");
    return text("Unsubscribed.", 200);
  }
  await unsubscribe(email, "link");
  return redirect(`/u/${encodeURIComponent(token)}/done`, 303);
}
