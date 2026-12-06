"use client";

import * as React from "react";
import { highlightSegments, type Segment } from "@/lib/template/highlight";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";

const MARK: Record<Segment["kind"], string> = {
  text: "",
  placeholder: "rounded-sm bg-accent-subtle text-accent-text",
  spintax: "underline decoration-muted decoration-dotted underline-offset-4",
  invalid: "text-danger underline decoration-danger decoration-wavy underline-offset-4",
};

export interface TemplateEditorProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "children"> {
  value: string;
  onValueChange: (value: string) => void;
}

/**
 * Template body editor (design §3). A transparent textarea sits over a mirror that draws the same
 * text with `{{placeholders}}` as accent chips, spintax groups underlined dotted and malformed
 * tokens underlined in danger. Both layers use the same mono font, padding and wrapping, and the
 * textarea grows with its content, so the layers never scroll apart. Marks change colour only,
 * never metrics.
 */
export const TemplateEditor = React.forwardRef<HTMLTextAreaElement, TemplateEditorProps>(function TemplateEditor(
  { value, onValueChange, className, rows = 8, ...props },
  forwarded,
) {
  const inner = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(forwarded, () => inner.current as HTMLTextAreaElement);

  // Grow to fit (no inner scrollbar, so the mirror's wrapping width always matches).
  React.useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);

  const segments = React.useMemo(() => highlightSegments(value), [value]);

  return (
    <div className="relative rounded-md bg-surface-2">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-md border border-transparent px-3 py-2 font-mono text-sm wrap-break-word whitespace-pre-wrap text-text"
      >
        {segments.map((s, i) =>
          s.kind === "text" ? (
            <React.Fragment key={i}>{s.text}</React.Fragment>
          ) : (
            <span key={i} className={MARK[s.kind]}>
              {s.text}
            </span>
          ),
        )}
        {/* A trailing newline needs a character after it to take up a line, as in the textarea. */}
        {"​"}
      </div>
      <textarea
        ref={inner}
        rows={rows}
        spellCheck
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className={cn(
          controlClasses,
          "relative block resize-none overflow-hidden bg-transparent py-2 font-mono wrap-break-word whitespace-pre-wrap text-transparent caret-text selection:bg-accent-subtle selection:text-transparent",
          className,
        )}
        {...props}
      />
    </div>
  );
});
