"use client";

import * as React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { escapeHtml, isExactSource, plainTextToHtml, signatureImageSources } from "@/lib/gmail/plain-html";
import { ICON } from "./icon";

export interface EmailPreviewProps {
  /** "Rita Alvarez <rita@vigorlaunchpad.com>" */
  from: string;
  to: string;
  subject: string;
  /** Rendered plain-text body. */
  text: string;
  /**
   * Rendered HTML body (template markup with values already HTML-escaped). A plain-text template
   * (null) still has an HTML version when the signature has markup, as buildMime sends it.
   */
  html?: string | null;
  view?: "text" | "html";
  /** COMPANY_POSTAL_ADDRESS; null shows that it is not configured. */
  postalAddress: string | null;
  /** The sending mailbox's enabled Gmail signature (cleaned), shown between body and footer like buildMime. */
  signature?: { text: string; html: string } | null;
  className?: string;
}

/** The HTML preview may not run code or fetch anything (R26): no scripts, no remote loads. */
export const PREVIEW_CSP = "default-src 'none'; style-src 'unsafe-inline'";

type Sig = { text: string; html: string } | null | undefined;

/**
 * The HTML part buildMime will send, without the compliance footer (shown below the frame), or null
 * when the message goes out text-only. Mirrors buildMime: a plain-text template gets an HTML part
 * (its escaped text) only when the signature has markup; the signature follows a "-- " line.
 */
export function sentHtml({ text, html, signature }: { text: string; html: string | null | undefined; signature: Sig }): string | null {
  const sig = signature?.text.trim() ? signature : null;
  const sigMarkup = sig?.html.trim() ?? "";
  const body = html ?? (sigMarkup ? plainTextToHtml(text) : null);
  if (body === null) return null;
  if (!sig) return body;
  // Same as buildMime: without cleaned html, the escaped text stands in for it.
  const sigHtml = sigMarkup || escapeHtml(sig.text.replace(/\s+$/, "").replace(/^\s*\n/, "")).replace(/\r?\n/g, "<br>");
  return `${body}\n<div>-- <br>\n${sigHtml}</div>`;
}

type Palette = { text: string; link: string; surface: string; scheme: string };

/** Current theme colors, read from the tokens so the iframe matches the card it sits in. */
export function usePalette(): Palette | null {
  const [palette, setPalette] = React.useState<Palette | null>(null);
  React.useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const css = getComputedStyle(root);
      setPalette({
        text: css.getPropertyValue("--text").trim(),
        link: css.getPropertyValue("--accent-text").trim(),
        surface: css.getPropertyValue("--surface-1").trim(),
        scheme: root.dataset.theme === "light" ? "light" : "dark",
      });
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);
  return palette;
}

/**
 * `imgSources`: the signature images' exact URLs (signatureImageSources); only these may load, the
 * same static images every recipient gets. Anything that is not an exact https URL is ignored.
 */
/**
 * What the HTML frame shows: sentHtml, with any <img> in the template part removed (templates may
 * not carry images, R26; unsaved editor markup is not rendered with them). The signature's stay.
 */
export function previewHtml(m: { text: string; html: string | null | undefined; signature: Sig }): string | null {
  return sentHtml({ ...m, html: m.html == null ? m.html : m.html.replace(/<img\b[^>]*>/gi, "") });
}

export function previewDocument(html: string, p: Palette, imgSources: string[] = []): string {
  const safe = (v: string) => v.replace(/[^#\w\s(),.%-]/g, "");
  const sources = imgSources.filter(isExactSource);
  const csp = sources.length ? `${PREVIEW_CSP}; img-src ${sources.join(" ")}` : PREVIEW_CSP;
  return (
    "<!doctype html><html><head><meta charset=\"utf-8\">" +
    `<meta http-equiv="Content-Security-Policy" content="${csp}">` +
    `<style>:root{color-scheme:${safe(p.scheme)}}body{margin:0;padding:0;background:${safe(p.surface)};` +
    `color:${safe(p.text)};font:16px/24px system-ui,sans-serif;overflow-wrap:anywhere}` +
    `a{color:${safe(p.link)}}p{margin:0 0 16px}</style></head><body>${html}</body></html>`
  );
}

/**
 * Renders a message the way a mail client shows it: From / To / Subject, the body in text-base,
 * then the compliance footer that buildMime appends at send time (shown, not editable).
 */
export function EmailPreview({ from, to, subject, text, html, view = "text", postalAddress, signature, className }: EmailPreviewProps) {
  const palette = usePalette();
  const sig = signature?.text.trim() ? signature : null;
  const htmlWithSig = previewHtml({ text, html, signature: sig });
  const showHtml = view === "html" && htmlWithSig !== null;
  return (
    <article aria-label="Email preview" className={cn("flex flex-col rounded-md bg-surface-1 shadow-raised", className)}>
      <dl className="flex flex-col gap-1 border-b border-border px-6 py-4 text-sm">
        <div className="flex gap-4">
          <dt className="w-16 shrink-0 text-muted">From</dt>
          <dd className="min-w-0 truncate text-text">{from}</dd>
        </div>
        <div className="flex gap-4">
          <dt className="w-16 shrink-0 text-muted">To</dt>
          <dd className="min-w-0 truncate font-mono text-text">{to}</dd>
        </div>
        <div className="flex gap-4">
          <dt className="w-16 shrink-0 text-muted">Subject</dt>
          <dd className="min-w-0 font-medium wrap-break-word text-text">
            {subject || <span className="font-normal text-faint">No subject</span>}
          </dd>
        </div>
      </dl>
      <div className="px-6 py-6">
        {showHtml ? (
          palette && (
            <iframe
              title="HTML version of the email"
              sandbox=""
              referrerPolicy="no-referrer"
              srcDoc={previewDocument(htmlWithSig ?? "", palette, signatureImageSources(sig?.html ?? ""))}
              className="block h-96 w-full border-0"
            />
          )
        ) : (
          <div className="text-base wrap-break-word whitespace-pre-wrap text-text">
            {text || <span className="text-faint">The plain-text body is empty.</span>}
            {sig && (
              <div aria-label="Signature" className="mt-4">
                {`-- \n${sig.text.replace(/\s+$/, "")}`}
              </div>
            )}
          </div>
        )}
      </div>
      <footer className="flex flex-col gap-2 border-t border-dashed border-border px-6 py-4">
        <p className="flex items-center gap-1.5 text-xs text-faint">
          <Lock {...ICON} size={14} />
          Added automatically to every email
        </p>
        <div className="flex flex-col gap-1 text-sm text-muted">
          <p>
            If you&rsquo;d rather not hear from me, <span className="text-accent-text underline">unsubscribe here</span>.
          </p>
          <p className="whitespace-pre-line">
            {postalAddress ?? <span className="text-warning">Postal address not configured (COMPANY_POSTAL_ADDRESS)</span>}
          </p>
        </div>
      </footer>
    </article>
  );
}
