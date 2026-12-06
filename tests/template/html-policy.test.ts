import { describe, expect, it } from "vitest";
import { htmlPolicyViolations } from "@/lib/template/html-policy";

const codes = (html: string) => htmlPolicyViolations(html).map((v) => v.code);
const matches = (html: string) => htmlPolicyViolations(html).map((v) => v.match);

describe("htmlPolicyViolations (R27: allow-list for rep-authored HTML)", () => {
  it("accepts simple formatting with safe links", () => {
    expect(
      htmlPolicyViolations(
        "<h2>Hello</h2><p>Hi {{first_name}},</p><p><b>Bold</b>, <strong>strong</strong>, <i>i</i>, <em>em</em>, <u>u</u><br>" +
          '<a href="https://halyard.example/work">our work</a> or ' +
          "<a href='mailto:ines@halyard.example'>reply</a> or <a href=http://x.example>x</a></p>" +
          "<ul><li>one</li></ul><ol><li>two</li></ol><blockquote><div><span>q</span></div></blockquote><hr>" +
          "<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>{Hi|Hello} {{company|there}}</td></tr></tbody></table>" +
          "<!-- a note --> 3 &lt; 4",
      ),
    ).toEqual([]);
  });

  it("allows a placeholder after the scheme", () => {
    expect(htmlPolicyViolations('<a href="https://{{website|halyard.example}}">site</a>')).toEqual([]);
  });

  describe("bypasses found in review", () => {
    it("entity-encoded url() inside style", () => {
      expect(codes('<p style="background-image:u&#114;l(https://t.example/p.gif)">x</p>')).toEqual([
        "disallowed_attribute",
      ]);
    });
    it("CSS-escaped url() inside <style>", () => {
      expect(matches("<style>p{background:\\75 rl(https://t.example/p.gif)}</style>")).toContain("<style>");
    });
    it("CSS-escaped @import inside <style>", () => {
      expect(matches('<style>@\\69mport "https://t.example/a.css";</style>')).toContain("<style>");
    });
    it("expression() in style", () => {
      expect(matches('<div style="width:expression(alert(1))">x</div>')).toEqual(["style="]);
    });
  });

  it.each([
    ["<IMG SRC=x>", "<img>"],
    ["<img src=x>", "<img>"],
    ["<svg><image href='https://t.example/p.png'/></svg>", "<svg>"],
    ["<math><mi>x</mi></math>", "<math>"],
    ['<meta http-equiv="refresh" content="0;url=https://t.example">', "<meta>"],
    ['<base href="https://t.example/">', "<base>"],
    ["<script>alert(1)</script>", "<script>"],
    ["<iframe></iframe>", "<iframe>"],
    ['<link rel="stylesheet" href="https://x">', "<link>"],
    ["<form></form>", "<form>"],
    ["<video></video>", "<video>"],
    ["<picture></picture>", "<picture>"],
    ["<html><body><p>x</p></body></html>", "<html>"],
    ["<head></head>", "<head>"],
    ["<font color=red>x</font>", "<font>"],
  ])("rejects a tag outside the allow-list: %s", (html, match) => {
    expect(matches(html)).toContain(match);
    expect(codes(html)).toContain("disallowed_tag");
  });

  it.each([
    ['<p class="x">x</p>', "class="],
    ['<p onclick="x()">x</p>', "onclick="],
    ['<td background="https://t.example/p.gif">x</td>', "background="],
    ['<p src="https://t.example/p.gif">x</p>', "src="],
    ['<a href="https://x.example" ping="https://t.example/ping">x</a>', "ping="],
    ['<p data-src="x">x</p>', "data-src="],
    ['<span href="javascript:x">x</span>', "href="],
  ])("rejects any attribute but href on a link: %s", (html, match) => {
    expect(htmlPolicyViolations(html)).toEqual([expect.objectContaining({ code: "disallowed_attribute", match })]);
  });

  it.each([
    "<!DOCTYPE html><p>x</p>",
    "<!--[if mso]><img src=x><![endif]-->",
    "<![if !mso]><p>x</p><![endif]>",
    "<!-- <img src=x> -->",
  ])("rejects doctypes and conditional comments: %s", (html) => {
    expect(codes(html)).toContain("disallowed_markup");
  });

  it("treats an escaped &lt; as literal text", () => {
    expect(htmlPolicyViolations("<p>&lt;img src=x&gt; is how a pixel looks</p>")).toEqual([]);
  });

  it.each(["< img src=x>", "<{img|img} s{r|r}c=x>", "<{{tag}} src=x>", "< /p>"])(
    "rejects a broken or generated tag in text: %s",
    (html) => {
      expect(codes(html)).toContain("disallowed_markup");
    },
  );

  it.each([
    '<a href="javascript:alert(1)">x</a>',
    "<a href='JavaScript:alert(1)'>x</a>",
    '<a href="java&#x09;script:alert(1)">x</a>',
    '<a href="&#106;&#97;&#118;&#97;&#115;&#99;&#114;&#105;&#112;&#116;:alert(1)">x</a>',
    '<a href="javascript&colon;alert(1)">x</a>',
    '<a href="  javascript:alert(1)">x</a>',
    '<a href="data:text/html,hi">x</a>',
    '<a href="ftp://x.example">x</a>',
    '<a href="/relative">x</a>',
    '<a href="#top">x</a>',
    '<a href="{{website}}">x</a>',
    "<a href=vbscript:x>x</a>",
    "<a href>x</a>",
  ])("rejects a link that is not http, https or mailto: %s", (html) => {
    expect(codes(html)).toEqual(["unsafe_link"]);
  });

  it("explains each violation in plain words", () => {
    const [v] = htmlPolicyViolations('<a href="javascript:x">x</a>');
    expect(v.message).toMatch(/https:\/\/, http:\/\/ or mailto:/);
    const [t] = htmlPolicyViolations("<img src=x>");
    expect(t.message).toMatch(/<img>/);
    expect(t.message).toMatch(/simple formatting/);
    const [s] = htmlPolicyViolations('<p style="color:red">x</p>');
    expect(s.message).toMatch(/style=/);
  });

  it("reports each distinct problem once", () => {
    expect(htmlPolicyViolations("<img src=a><img src=b>").filter((v) => v.match === "<img>")).toHaveLength(1);
  });
});
