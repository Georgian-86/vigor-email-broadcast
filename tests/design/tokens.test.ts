import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
// globals.css is where the token values live; everything else must reference tokens.
const TOKEN_SOURCE = path.join(root, "src/app/globals.css");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(tsx?|css)$/.test(name) && p !== TOKEN_SOURCE ? [p] : [];
  });
}

const scanned = ["src/components", "src/app"].flatMap((d) => files(path.join(root, d)));

/** `file:line: text` for every line matching `re`. */
function offenders(re: RegExp): string[] {
  return scanned.flatMap((f) =>
    readFileSync(f, "utf8")
      .split("\n")
      .flatMap((line, i) => (re.test(line) ? [`${path.relative(root, f)}:${i + 1}: ${line.trim()}`] : [])),
  );
}

describe("design tokens", () => {
  it("scans the component and app sources", () => {
    expect(scanned.some((f) => f.includes(`${path.sep}components${path.sep}ui${path.sep}`))).toBe(true);
  });

  it("has no raw hex colors outside globals.css", () => {
    expect(offenders(/#[0-9a-fA-F]{3,8}\b/)).toEqual([]);
  });

  it("has no arbitrary Tailwind values or variants", () => {
    // `text-[13px]`, `bg-[#…]`, `w-[232px]`, `data-[state=open]:` … — tokens and @custom-variant only.
    expect(offenders(/-\[/)).toEqual([]);
  });

  it("has no inline style colors or sizes", () => {
    expect(offenders(/style=\{\{[^}]*(color|background|fontSize|padding|margin|borderRadius)/)).toEqual([]);
  });
});
