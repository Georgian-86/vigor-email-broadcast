"use client";

import * as React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export interface EmailPreviewProps {
  /** "Rita Alvarez <rita@vigorlaunchpad.com>" */
  from: string;
  to: string;
  subject: string;
  /** Rendered plain-text body. */
  text: string;
  /** Rendered HTML body (template markup with values already HTML-escaped). */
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

export function previewDocument(html: string, p: Palette): string {
  const safe = (v: string) => v.replace(/[^#\w\s(),.%-]/g, "");
  return (
    "<!doctype html><html><head><meta charset=\"utf-8\">" +
    `<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">` +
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
  const showHtml = view === "html" && html != null;
  const sig = signature?.text.trim() ? signature : null;
  // Same as buildMime: without cleaned html, the escaped text stands in for it.
  const sigHtml = sig ? sig.html || sig.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>") : "";
  const htmlWithSig = html != null && sig ? `${html}\n<div>-- <br>\n${sigHtml}</div>` : html;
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
              srcDoc={previewDocument(htmlWithSig ?? "", palette)}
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
