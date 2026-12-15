"use client";

import * as React from "react";

/**
 * The wizard step's title. Focus moves to it when the step changes (keyed by step in page.tsx, so
 * it remounts), so a screen reader announces the new step and Tab continues from the top of it.
 */
export function StepHeading({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    ref.current?.focus({ preventScroll: false });
  }, []);
  return (
    <h2 ref={ref} tabIndex={-1} className="focus-ring rounded-sm text-2xl text-text outline-none">
      {children}
    </h2>
  );
}
