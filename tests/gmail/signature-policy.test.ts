import { describe, expect, it } from "vitest";
import { SIGNATURE_MAX_BYTES, cleanSignature } from "@/lib/gmail/signature-policy";

const ok = (html: string) => {
  const r = cleanSignature(html);
  if (!r.ok) throw new Error(`expected ok, got ${r.reason}`);
  return r;
};

describe("cleanSignature: tags", () => {
  it("drops <img> entirely, including a tracking pixel and its alt text", () => {
    const r = ok('<div>Dana<img src="https://t.example/p.gif" alt="logo" width="1"></div>');
    expect(r.html).toBe("<div>Dana</div>");
    expect(r.html).not.toMatch(/img|src=|logo/i);
  });

  it("drops script and style elements with their contents", () => {
    const r = ok("<div>Dana<script>alert(1)</script><style>p{color:red}</style></div>");
    expect(r.html).toBe("<div>Dana</div>");
  });

  it("unwraps other disallowed tags but keeps their text", () => {
    const r = ok("<div><font color=\"red\">Dana</font> <center>Rep</center></div>");
    expect(r.html).toBe("<div>Dana Rep</div>");
  });

  it("keeps allowed formatting tags and void tags", () => {
    expect(ok("<p><b>Dana</b><br>Head of <i>Sales</i></p><hr>").html).toBe("<p><b>Dana</b><br>Head of <i>Sales</i></p><hr>");
  });

  it("drops class, id, src and event-handler attributes", () => {
    expect(ok('<div class="gmail_signature" id="x" onclick="x()">Dana</div>').html).toBe("<div>Dana</div>");
  });

  it("escapes text and is idempotent", () => {
    const once = ok("<p>A &amp; B &lt;tag&gt; \"q\"</p>").html;
    expect(once).toBe("<p>A &amp; B &lt;tag&gt; \"q\"</p>");
    expect(ok(once).html).toBe(once);
  });
});

describe("cleanSignature: styles", () => {
  it("keeps only color, font-weight, font-style, font-size, font-family", () => {
    const r = ok('<span style="color: #333; font-weight: bold; margin: 0; background: red; font-size: 12px; font-family: Arial, sans-serif; font-style: italic">Dana</span>');
    expect(r.html).toBe('<span style="color: #333; font-weight: bold; font-size: 12px; font-family: Arial, sans-serif; font-style: italic">Dana</span>');
  });

  it("drops declarations with url(), expression, @import or a backslash", () => {
    const r = ok(
      '<span style="color: url(https://t.example/p.gif); font-family: expression(alert(1)); font-size: @import x; font-weight: \\62 old; font-style: URL (x)">Dana</span>',
    );
    expect(r.html).toBe("<span>Dana</span>");
  });

  it("drops the whole style attribute when nothing survives", () => {
    expect(ok('<p style="background-image: url(x)">Dana</p>').html).toBe("<p>Dana</p>");
  });
});

describe("cleanSignature: links", () => {
  it("keeps https, mailto and tel links", () => {
    const r = ok('<a href="https://vigor.com">vigor.com</a> <a href="mailto:dana@vigor.com">dana@vigor.com</a> <a href="tel:+15551234567">555 123 4567</a>');
    expect(r.html).toBe('<a href="https://vigor.com">vigor.com</a> <a href="mailto:dana@vigor.com">dana@vigor.com</a> <a href="tel:+15551234567">555 123 4567</a>');
  });

  it("unwraps javascript:, data: and http: links to their text", () => {
    expect(ok('<a href="javascript:alert(1)">Click</a>').html).toBe("Click");
    expect(ok('<a href=" JaVa\tScript:alert(1)">Click</a>').html).toBe("Click");
    expect(ok('<a href="data:text/html,hi">Data</a>').html).toBe("Data");
    expect(ok('<a href="http://vigor.com">Site</a>').html).toBe("Site");
    expect(ok("<a>No href</a>").html).toBe("No href");
  });

  it("strips utm_* query parameters and keeps the rest", () => {
    const r = ok('<a href="https://vigor.com/p?utm_source=sig&amp;id=7&amp;UTM_Medium=email">Site</a>');
    expect(r.html).toBe('<a href="https://vigor.com/p?id=7">Site</a>');
    expect(ok('<a href="https://vigor.com/?utm_source=x">Site</a>').html).toBe('<a href="https://vigor.com/">Site</a>');
  });

  it("unwraps a google.com/url?q= redirect", () => {
    const r = ok('<a href="https://www.google.com/url?q=https://vigor.com/about?utm_campaign%3Dx&amp;sa=D&amp;source=editors">About</a>');
    expect(r.html).toBe('<a href="https://vigor.com/about">About</a>');
  });

  it("a google redirect to a disallowed scheme is unwrapped to text", () => {
    expect(ok('<a href="https://www.google.com/url?q=javascript:alert(1)">x</a>').html).toBe("x");
  });

  it("flags (does not block) a link whose text is a different domain than its href", () => {
    const r = ok('<a href="https://evil.example/login">www.vigor.com</a> <a href="https://vigor.com/">vigor.com</a>');
    expect(r.html).toContain('href="https://evil.example/login"');
    expect(r.flagged).toEqual([{ text: "www.vigor.com", href: "https://evil.example/login" }]);
  });

  it("flags a mailto whose visible address differs", () => {
    const r = ok('<a href="mailto:other@evil.example">dana@vigor.com</a>');
    expect(r.flagged).toEqual([{ text: "dana@vigor.com", href: "mailto:other@evil.example" }]);
  });
});

describe("cleanSignature: size", () => {
  it(`refuses cleaned HTML over ${SIGNATURE_MAX_BYTES} bytes`, () => {
    const big = `<p>${"a".repeat(SIGNATURE_MAX_BYTES)}</p>`;
    expect(cleanSignature(big)).toEqual({ ok: false, reason: "too_large" });
  });

  it("measures the cleaned HTML, not the source (a big inline image does not count)", () => {
    const r = ok(`<p>Dana</p><img src="data:image/png;base64,${"A".repeat(50_000)}">`);
    expect(r.html).toBe("<p>Dana</p>");
  });

  it("an empty signature cleans to empty strings", () => {
    expect(ok("")).toMatchObject({ html: "", text: "", flagged: [] });
    expect(ok("<div><img src=x></div>").text).toBe("");
  });
});

describe("cleanSignature: plain text", () => {
  it("renders a realistic Gmail signature readably", () => {
    const html =
      '<div dir="ltr"><div><b style="color:#222">Dana Rep</b></div>' +
      "<div>Head of Sales, Vigor Launchpad</div>" +
      '<div>M: <a href="tel:+15551234567">+1 (555) 123-4567</a></div>' +
      '<div>E: <a href="mailto:dana@vigor.com">dana@vigor.com</a></div>' +
      '<div><a href="https://www.vigor.com/?utm_source=sig">www.vigor.com</a> | <a href="https://www.linkedin.com/in/dana">LinkedIn</a></div>' +
      "<div>1 Main St<br>Springfield, IL 62701</div>" +
      '<div><img src="https://cdn.vigor.com/logo.png"></div></div>';
    expect(ok(html).text).toBe(
      [
        "Dana Rep",
        "Head of Sales, Vigor Launchpad",
        "M: +1 (555) 123-4567",
        "E: dana@vigor.com",
        "www.vigor.com | LinkedIn (https://www.linkedin.com/in/dana)",
        "1 Main St",
        "Springfield, IL 62701",
      ].join("\n"),
    );
  });

  it("shows tel/mailto values when the text differs", () => {
    const r = ok('<p><a href="tel:+15551234567">Call me</a><br><a href="mailto:dana@vigor.com">Email me</a></p>');
    expect(r.text).toBe("Call me (+15551234567)\nEmail me (dana@vigor.com)");
  });

  it("a local number for an international tel: link is the same number", () => {
    expect(ok('<a href="tel:+15551234567">555 123 4567</a>').text).toBe("555 123 4567");
    expect(ok('<a href="tel:+15551234567">123</a>').text).toBe("123 (+15551234567)");
  });

  it("collapses whitespace and keeps paragraph breaks", () => {
    expect(ok("<p>Dana\n   Rep</p><p>Sales</p>").text).toBe("Dana Rep\n\nSales");
  });
});
