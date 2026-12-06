import { describe, expect, it } from "vitest";
import { htmlPolicyViolations } from "@/lib/template/html-policy";

const codes = (html: string) => htmlPolicyViolations(html).map((v) => v.code);

describe("htmlPolicyViolations (R26: no tracking in rep-authored HTML)", () => {
  it("accepts plain markup with safe links", () => {
    expect(
      htmlPolicyViolations(
        '<p>Hi {{first_name}},</p><p><a href="https://halyard.example/work">our work</a> or ' +
          "<a href='mailto:ines@halyard.example'>reply</a> or <a href=http://x.example>x</a></p>",
      ),
    ).toEqual([]);
  });

  it.each([
    "<img src=x>",
    "<IMG SRC=x>",
    "<script>alert(1)</script>",
    "<iframe></iframe>",
    "<object></object>",
    "<embed>",
    '<link rel="stylesheet" href="https://x">',
    "<form></form>",
    "<video></video>",
    "<audio></audio>",
    "<source>",
    '<p srcset="a 1x">',
    '<table background="https://t.example/p.gif">',
    "<table BACKGROUND = 'x'>",
    '<div style="background-image: url(https://t.example/p.gif)">',
    '<div style="background:URL (x)">',
  ])("rejects remote-loading markup: %s", (html) => {
    expect(codes(html)).toContain("remote_content");
  });

  it.each([
    "<style>@import 'https://t.example/a.css';</style>",
    '<div style="background-image: image-set(\'x.png\' 1x)">',
    '<a href="https://x.example" ping="https://t.example/ping">x</a>',
    "<svg><image href='https://t.example/p.png'/></svg>",
    "<input type=image src=x>",
    '<p data-src="x" src="y">',
  ])("rejects other remote fetches and tracking hooks: %s", (html) => {
    expect(codes(html)).toContain("remote_content");
  });

  it.each([
    '<a href="javascript:alert(1)">x</a>',
    "<a href='JavaScript:alert(1)'>x</a>",
    '<a href="java&#x09;script:alert(1)">x</a>',
    '<a href="javascript&colon;alert(1)">x</a>',
    '<a href="data:text/html,hi">x</a>',
    '<a href="ftp://x.example">x</a>',
    '<a href="/relative">x</a>',
    '<a href="#top">x</a>',
    '<a href="{{website}}">x</a>',
    "<a href=vbscript:x>x</a>",
  ])("rejects a link that is not http, https or mailto: %s", (html) => {
    expect(codes(html)).toEqual(["unsafe_link"]);
  });

  it("explains each violation in plain words", () => {
    const [v] = htmlPolicyViolations('<a href="javascript:x">x</a>');
    expect(v.message).toMatch(/https:\/\/, http:\/\/ or mailto:/);
    const [r] = htmlPolicyViolations("<img src=x>");
    expect(r.message).toMatch(/img/);
  });

  it("allows a placeholder after the scheme", () => {
    expect(htmlPolicyViolations('<a href="https://{{website|halyard.example}}">site</a>')).toEqual([]);
  });

  it("reports each distinct problem once", () => {
    expect(htmlPolicyViolations("<img src=a><img src=b>").filter((v) => v.match === "<img")).toHaveLength(1);
  });
});
