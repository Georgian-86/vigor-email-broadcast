import { expect, type Page } from "@playwright/test";

/** The page never scrolls sideways: nothing is wider than the viewport. */
export async function noSideScroll(page: Page) {
  const { overflow, culprits } = await page.evaluate(() => {
    const w = window.innerWidth;
    // The outermost elements that stick out past the right edge, to say what to fix.
    const culprits = Array.from(document.body.querySelectorAll<HTMLElement>("*"))
      .filter((el) => el.getBoundingClientRect().right > w + 0.5)
      .filter((el) => !el.parentElement || el.parentElement.getBoundingClientRect().right <= w + 0.5)
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 80)} right=${Math.round(el.getBoundingClientRect().right)}`);
    return { overflow: document.documentElement.scrollWidth - w, culprits };
  });
  expect(overflow, `page scrolls sideways: ${culprits.join(" | ")}`).toBeLessThanOrEqual(0);
}

/** Smallest touch target (WCAG 2.5.5 size, the plan's 44 x 44 px rule on phones). */
export const TOUCH_MIN = 44;

/**
 * Visible interactive elements smaller than 44 x 44 px, described for the failure message.
 * A checkbox or radio counts its label as the target (tapping the label toggles it). Links inside
 * running text are exempt (WCAG 2.5.8 inline exception), as are visually hidden skip links.
 */
export async function smallTouchTargets(page: Page): Promise<string[]> {
  return page.evaluate((min) => {
    const sel = [
      "a[href]",
      "button",
      "input:not([type=hidden])",
      "select",
      "textarea",
      "summary",
      "[role=button]",
      "[role=tab]",
      "[role=radio]",
      "[role=checkbox]",
      "[role=switch]",
      "[role=combobox]",
    ].join(",");
    const out: string[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const own = el.getBoundingClientRect();
      if (own.width <= 1 || own.height <= 1) continue; // not rendered, or visually hidden (sr-only)
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || style.opacity === "0") continue;
      // Visually hidden until focused (the skip link): keyboard only, not a touch target.
      if (style.clipPath === "inset(50%)" || style.clip === "rect(0px, 0px, 0px, 0px)") continue;
      // A control inside a bigger tappable control (a label or a button) is that control's target.
      let box: DOMRect = own;
      if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
        const label = el.closest("label") ?? (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null);
        if (label) box = label.getBoundingClientRect();
      }
      // Inline links in a sentence (WCAG 2.5.8 exception).
      if (el.tagName === "A" && el.parentElement && /^(P|LI|SPAN|DD)$/.test(el.parentElement.tagName)) {
        const text = (el.parentElement.textContent ?? "").trim();
        if (text.length > (el.textContent ?? "").trim().length + 1) continue;
      }
      if (box.width < min - 0.5 || box.height < min - 0.5) {
        const name = (el.getAttribute("aria-label") ?? el.textContent ?? el.getAttribute("name") ?? "").trim().slice(0, 40);
        out.push(`${el.tagName.toLowerCase()} "${name}" ${Math.round(box.width)}x${Math.round(box.height)}`);
      }
    }
    return out;
  }, TOUCH_MIN);
}
