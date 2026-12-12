import { describe, expect, it } from "vitest";
import { parseFragment } from "parse5";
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
  it("keeps text and layout properties; drops the rest (background shorthand, position, opacity)", () => {
    const r = ok('<span style="color: #333; font-weight: bold; margin: 0; background: red; position: absolute; opacity: 0.5; font-size: 12px; font-family: Arial, sans-serif; font-style: italic">Dana</span>');
    expect(r.html).toBe('<span style="color: #333; font-weight: bold; margin: 0; font-size: 12px; font-family: Arial, sans-serif; font-style: italic">Dana</span>');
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

describe("cleanSignature: regression table", () => {
  it.each([
    ["entity-encoded javascript: scheme", '<a href="&#106;avascript:alert(1)">x</a>', "x"],
    ["tab-split javascript: scheme", '<a href="java&#x09;script:alert(1)">x</a>', "x"],
    ["uppercase tag and attributes", '<A HREF="https://vigor.com">x</A><SPAN STYLE="COLOR: red">y</SPAN>', '<a href="https://vigor.com">x</a><span style="color: red">y</span>'],
    ["CSS hex escape in a value", '<span style="color: r\\65 d">x</span>', "<span>x</span>"],
    ["CSS escape inside url(", '<span style="font-family: u\\72l(https://t.test/p)">x</span>', "<span>x</span>"],
    ["entity-encoded url(", '<span style="font-family: url&#40;https://t.test/p)">x</span>', "<span>x</span>"],
    ["<svg> with a link and style", '<p>a<svg><a href="https://t.test">t</a><style>p{}</style></svg>b</p>', "<p>ab</p>"],
    ["<math> with a link", '<p>a<math><a href="https://t.test">t</a></math>b</p>', "<p>ab</p>"],
    ["Outlook conditional comment with an image", '<p>a<!--[if mso]><img src="https://t.test/p.gif"><![endif]-->b</p>', "<p>ab</p>"],
    ["<xmp> raw text", '<div>a<xmp><img src="https://t.test/p.gif"></xmp>b</div>', "<div>ab</div>"],
    ["<noembed> raw text", '<p>a<noembed><img src="https://t.test/p.gif"></noembed>b</p>', "<p>ab</p>"],
    ["duplicate style attributes (first wins, then filtered)", '<span style="color: red" style="background: url(x)">x</span>', '<span style="color: red">x</span>'],
  ])("%s", (_name, input, expected) => {
    expect(ok(input).html).toBe(expected);
  });

  it.each([
    ["https", '<a href="https://vigor.com/&quot; onclick=&quot;alert(1)">t</a>'],
    ["mailto", '<a href="mailto:a@vigor.com&quot; onmouseover=&quot;alert(1)">t</a>'],
    ["tel", '<a href="tel:+1555&quot; onclick=&quot;alert(1)">t</a>'],
  ])("&quot; in a %s href cannot break out of the attribute", (_scheme, input) => {
    const out = ok(input).html;
    const frag = parseFragment(out);
    const a = frag.childNodes[0] as unknown as { tagName?: string; attrs: { name: string }[] };
    if (a.tagName) expect(a.attrs.map((x) => x.name)).toEqual(["href"]);
    expect(out).not.toMatch(/"\s+on\w+=/);
    expect(ok(out).html).toBe(out); // stable
  });
});

describe("cleanSignature: hidden text", () => {
  it.each([
    ["font-size: 1px", "<span>x</span>"],
    ["font-size: 7.5px", "<span>x</span>"],
    ["font-size: 5pt", "<span>x</span>"],
    ["font-size: 0", "<span>x</span>"],
    ["font-size: 0.5em", "<span>x</span>"],
    ["font-size: 50%", "<span>x</span>"],
    ["font-size: 0.4rem", "<span>x</span>"],
    ["font-size: calc(1px)", "<span>x</span>"],
    ["font-size: 8px", '<span style="font-size: 8px">x</span>'],
    ["font-size: 6pt", '<span style="font-size: 6pt">x</span>'],
    ["font-size: 0.8em", '<span style="font-size: 0.8em">x</span>'],
    ["font-size: 90%", '<span style="font-size: 90%">x</span>'],
    ["font-size: small", '<span style="font-size: small">x</span>'],
  ])("%s", (decl, expected) => {
    expect(ok(`<span style="${decl}">x</span>`).html).toBe(expected);
  });

  it.each(["#fff", "#FFFFFF", "white", "WHITE", "rgb(255, 255, 255)", "rgba(255,255,255,1)", "transparent", "rgba(0, 0, 0, 0)", "#ffffff00"])(
    "drops color: %s",
    (color) => {
      expect(ok(`<span style="color: ${color}; font-weight: bold">x</span>`).html).toBe('<span style="font-weight: bold">x</span>');
    },
  );

  it("keeps ordinary colors", () => {
    expect(ok('<span style="color: #222">x</span>').html).toBe('<span style="color: #222">x</span>');
    expect(ok('<span style="color: rgb(34, 34, 34)">x</span>').html).toBe('<span style="color: rgb(34, 34, 34)">x</span>');
  });
});

describe("cleanSignature: empty links", () => {
  it("nested anchors leave no empty anchor", () => {
    const r = ok('<a href="https://x.test/a"><a href="https://y.test/b">t</a></a>');
    expect(r.html).toBe('<a href="https://y.test/b">t</a>');
  });

  it("a link with no text (e.g. it wrapped only an image) is dropped", () => {
    expect(ok('<p>Dana <a href="https://vigor.com"><img src="https://t.test/logo.png"></a></p>').html).toBe("<p>Dana </p>");
    expect(ok('<p><a href="https://vigor.com"> <br> </a>x</p>').html).not.toContain("<a");
  });
});

const CO = { companyDomain: "vigorlaunchpad.com" };
const okCo = (html: string) => {
  const r = cleanSignature(html, CO);
  if (!r.ok) throw new Error(`expected ok, got ${r.reason}`);
  return r;
};
const LOGO = "https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo";

describe("cleanSignature: images (signature logo exception)", () => {
  it("keeps an allowlisted https img with width, height and alt", () => {
    expect(okCo(`<div>Golu<img src="${LOGO}" width="96" height="96" alt="Vigor Launchpad"></div>`).html).toBe(
      `<div>Golu<img src="${LOGO}" width="96" height="96" alt="Vigor Launchpad"></div>`,
    );
  });

  it.each([
    ["lh3.googleusercontent.com", "https://lh3.googleusercontent.com/a/x=s96"],
    ["*.ggpht.com", "https://yt3.ggpht.com/logo"],
    ["the company domain", "https://vigorlaunchpad.com/logo.png"],
    ["a company subdomain", "https://cdn.vigorlaunchpad.com/logo.png"],
  ])("keeps an image on %s", (_n, src) => {
    expect(okCo(`<img src="${src}">`).html).toBe(`<img src="${src}">`);
  });

  it("drops a non-https img", () => {
    expect(okCo('<p>a<img src="http://ci3.googleusercontent.com/x">b</p>').html).toBe("<p>ab</p>");
    expect(okCo('<p>a<img src="data:image/png;base64,AAAA">b</p>').html).toBe("<p>ab</p>");
    expect(okCo('<p>a<img src="//ci3.googleusercontent.com/x">b</p>').html).toBe("<p>ab</p>");
  });

  it("drops an img on a host that is not allowlisted", () => {
    for (const src of [
      "https://t.example/p.gif",
      "https://googleusercontent.com.evil.example/x",
      "https://evilgoogleusercontent.com/x",
      "https://vigorlaunchpad.com.evil.example/x",
      "https://user:pw@ci3.googleusercontent.com/x",
    ]) {
      expect(okCo(`<p>a<img src="${src}">b</p>`).html).toBe("<p>ab</p>");
    }
  });

  it("without a company domain only Google-hosted images are kept", () => {
    expect(ok('<img src="https://vigorlaunchpad.com/logo.png">').html).toBe("");
    expect(ok(`<img src="${LOGO}">`).html).toBe(`<img src="${LOGO}">`);
  });

  it("keeps at most two images and drops the third", () => {
    const html = okCo(`<img src="${LOGO}1"><img src="${LOGO}2"><img src="${LOGO}3">`).html;
    expect(html).toBe(`<img src="${LOGO}1"><img src="${LOGO}2">`);
  });

  it("drops width 601 (and other out-of-range or non-integer sizes), keeps 600", () => {
    expect(okCo(`<img src="${LOGO}" width="601" height="600">`).html).toBe(`<img src="${LOGO}" height="600">`);
    expect(okCo(`<img src="${LOGO}" width="0" height="1.5">`).html).toBe(`<img src="${LOGO}">`);
    expect(okCo(`<img src="${LOGO}" width="50%" height="-4">`).html).toBe(`<img src="${LOGO}">`);
  });

  it("drops srcset, data-*, event handlers and every other attribute", () => {
    const r = okCo(`<img src="${LOGO}" srcset="https://t.example/a.png 2x" data-track="1" onerror="x()" class="c" title="t" alt="Logo">`);
    expect(r.html).toBe(`<img src="${LOGO}" alt="Logo">`);
  });

  it("limits img styles to width, height, display block/inline-block and border", () => {
    const r = okCo(`<img src="${LOGO}" style="width: 96px; height: 96px; display: block; border: 0; float: left; color: red; margin: 4px">`);
    expect(r.html).toBe(`<img src="${LOGO}" style="width: 96px; height: 96px; display: block; border: 0">`);
    expect(okCo(`<img src="${LOGO}" style="display: none; width: 601px">`).html).toBe(`<img src="${LOGO}">`);
    expect(okCo(`<img src="${LOGO}" style="display: inline-block">`).html).toBe(`<img src="${LOGO}" style="display: inline-block">`);
  });

  it("alt is plain text (escaped, whitespace collapsed)", () => {
    const r = okCo(`<img src="${LOGO}" alt="A &quot;&gt; <b>  Co">`);
    expect(r.html).toBe(`<img src="${LOGO}" alt="A &quot;> <b> Co">`);
    expect(okCo(r.html).html).toBe(r.html);
  });

  it("an image adds nothing to the plain text", () => {
    expect(okCo(`<div>Golu<img src="${LOGO}" alt="Logo"></div>`).text).toBe("Golu");
  });
});

describe("cleanSignature: table layout", () => {
  it("keeps table, tbody, tr, td and their layout attributes (in a fixed order)", () => {
    const r = okCo(
      '<table cellpadding="0" cellspacing="0" border="0" width="100%" class="x"><tbody><tr align="left">' +
        '<td valign="top" align="center" width="120" bgcolor="#000" onclick="x()">a</td></tr></tbody></table>',
    );
    expect(r.html).toBe(
      '<table cellpadding="0" cellspacing="0" border="0" width="100%"><tbody><tr align="left">' +
        '<td width="120" align="center" valign="top">a</td></tr></tbody></table>',
    );
  });

  it("drops invalid layout attribute values", () => {
    const r = okCo('<table cellpadding="x" border="1;" width="auto"><tbody><tr><td valign="javascript:x" align="middle">a</td></tr></tbody></table>');
    expect(r.html).toBe("<table><tbody><tr><td>a</td></tr></tbody></table>");
  });

  it("keeps layout styles", () => {
    const style =
      "width: 300px; max-width: 100%; height: 20px; padding: 0 12px 0 0; padding-left: 4px; margin: 0; margin-top: 2px; " +
      "border: 0; border-left: 2px solid rgb(242,101,34); border-top-color: #ccc; vertical-align: top; text-align: left; " +
      "line-height: 1.4; background-color: #f5f5f5; border-collapse: collapse";
    expect(okCo(`<td style="${style}">a</td>`).html).toBe(`<td style="${style}">a</td>`);
  });

  it("strips url() in a style", () => {
    expect(okCo('<td style="background-color: url(https://t.example/p.gif); border: 1px solid url(x); padding: 2px">a</td>').html).toBe(
      '<td style="padding: 2px">a</td>',
    );
    expect(okCo('<table style="border-image: url(https://t.example/p.gif) 30"><tbody><tr><td>a</td></tr></tbody></table>').html).toBe(
      "<table><tbody><tr><td>a</td></tr></tbody></table>",
    );
  });

  it("strips display:none, position and expression", () => {
    expect(okCo('<td style="display: none; color: #222">a</td>').html).toBe('<td style="color: #222">a</td>');
    expect(okCo('<span style="display:none">a</span>').html).toBe("<span>a</span>");
    expect(okCo('<div style="position: absolute; left: -9999px">a</div>').html).toBe("<div>a</div>");
    expect(okCo('<div style="width: expression(alert(1))">a</div>').html).toBe("<div>a</div>");
  });

  it("drops sizes and margins that would hide text", () => {
    expect(okCo('<div style="height: 0; width: 0px; max-width: 0; line-height: 0">a</div>').html).toBe("<div>a</div>");
    expect(okCo('<div style="margin-left: -9999px; margin: 0 -500px">a</div>').html).toBe("<div>a</div>");
  });

  it("white text is kept on a coloured background, dropped on none; text matching its background is dropped", () => {
    expect(okCo('<td style="background-color: #f26522"><span style="color: #fff">Golu</span></td>').html).toBe(
      '<td style="background-color: #f26522"><span style="color: #fff">Golu</span></td>',
    );
    expect(okCo('<td><span style="color: #fff">Golu</span></td>').html).toBe("<td><span>Golu</span></td>");
    // Own text colour equal to the background: the background is dropped, then the colour (on white).
    expect(okCo('<td style="background-color: #eee; color: #EEE">x</td>').html).toBe("<td>x</td>");
  });
});

describe("cleanSignature: a Gmail table signature with a logo (golu-like)", () => {
  const source =
    '<div dir="ltr" class="gmail_signature" data-smartmail="gmail_signature"><table cellpadding="0" cellspacing="0" border="0" ' +
    'style="border-collapse:collapse;color:rgb(68,68,68);font-family:Arial,Helvetica,sans-serif"><tbody><tr>' +
    '<td valign="top" style="padding:0px 12px 0px 0px;vertical-align:top">' +
    '<a href="https://vigorlaunchpad.com/?utm_source=sig" target="_blank">' +
    '<img src="https://ci3.googleusercontent.com/mail-sig/AIorK4zGoluLogo" width="96" height="96" alt="Vigor Launchpad" ' +
    'style="display:block;border:0px" data-image-whitelisted="" class="CToWUd"></a></td>' +
    '<td valign="top" style="padding:0px 0px 0px 12px;border-left:2px solid rgb(242,101,34)">' +
    '<p style="margin:0px;font-size:14px;font-weight:bold;color:rgb(242,101,34)">Golu</p>' +
    '<p style="margin:0px;font-size:12px">Founder, Vigor Launchpad</p>' +
    '<p style="margin:0px;font-size:12px"><a href="https://vigorlaunchpad.com" style="color:rgb(17,85,204)">vigorlaunchpad.com</a></p>' +
    "</td></tr></tbody></table></div>";
  const expected =
    '<div><table cellpadding="0" cellspacing="0" border="0" ' +
    'style="border-collapse: collapse; color: rgb(68,68,68); font-family: Arial,Helvetica,sans-serif"><tbody><tr>' +
    '<td valign="top" style="padding: 0px 12px 0px 0px; vertical-align: top">' +
    '<img src="https://ci3.googleusercontent.com/mail-sig/AIorK4zGoluLogo" width="96" height="96" alt="Vigor Launchpad" ' +
    'style="display: block; border: 0px"></td>' +
    '<td valign="top" style="padding: 0px 0px 0px 12px; border-left: 2px solid rgb(242,101,34)">' +
    '<p style="margin: 0px; font-size: 14px; font-weight: bold; color: rgb(242,101,34)">Golu</p>' +
    '<p style="margin: 0px; font-size: 12px">Founder, Vigor Launchpad</p>' +
    '<p style="margin: 0px; font-size: 12px"><a href="https://vigorlaunchpad.com" style="color: rgb(17,85,204)">vigorlaunchpad.com</a></p>' +
    "</td></tr></tbody></table></div>";

  it("keeps the logo and the table layout, and round-trips unchanged", () => {
    const r = okCo(source);
    expect(r.html).toBe(expected);
    expect(okCo(r.html).html).toBe(r.html);
    expect(r.text).toBe("Golu\n\nFounder, Vigor Launchpad\n\nvigorlaunchpad.com");
    expect(r.flagged).toEqual([]);
  });
});

describe("Fix round 1 — I1/M6: image source rules", () => {
  it.each([
    ["Gmail image proxy /proxy/", "https://ci3.googleusercontent.com/proxy/AbC123#https://track.example/p.gif"],
    ["Gmail image proxy /proxy/ without fragment", "https://ci3.googleusercontent.com/proxy/AbC123"],
    ["/meips/ proxy", "https://ci5.googleusercontent.com/meips/AbC123#https://track.example/p.gif"],
    ["/meips/ proxy without fragment", "https://ci5.googleusercontent.com/meips/AbC123"],
    ["/proxy/ on an lh host", "https://lh3.googleusercontent.com/proxy/AbC123"],
    ["a #fragment on an allowed URL", "https://ci3.googleusercontent.com/mail-sig/AIorK4z#x"],
    ["an empty # fragment", "https://ci3.googleusercontent.com/mail-sig/AIorK4z#"],
    ["ci host outside /mail-sig/", "https://ci3.googleusercontent.com/other/AIorK4z"],
    ["other googleusercontent host", "https://docs.googleusercontent.com/x.png"],
    ["bare googleusercontent.com", "https://googleusercontent.com/x.png"],
    ["lh host with a bad suffix", "https://lh3-x_y.googleusercontent.com/x.png"],
    ["bare ggpht.com", "https://ggpht.com/x.png"],
    ["userinfo", "https://u:p@lh3.googleusercontent.com/x.png"],
    ["port", "https://lh3.googleusercontent.com:8443/x.png"],
    ["company domain with a port", "https://vigorlaunchpad.com:444/logo.png"],
    ["{{placeholder}}", "https://vigorlaunchpad.com/logo.png?u={{email}}"],
    ["}} alone", "https://vigorlaunchpad.com/logo}}.png"],
    ["{{ percent-encoded", "https://vigorlaunchpad.com/logo.png?u=%7B%7Bemail%7D%7D"],
    ["spintax", "https://vigorlaunchpad.com/{a|b}.png"],
  ])("drops %s", (_n, src) => {
    expect(okCo(`<p>a<img src="${src}">b</p>`).html).toBe("<p>ab</p>");
  });

  it.each([
    ["ci<n> /mail-sig/", "https://ci3.googleusercontent.com/mail-sig/AIorK4z"],
    ["lh<n>", "https://lh3.googleusercontent.com/d/abc=s96"],
    ["lh<n>-<alnum>", "https://lh7-us.googleusercontent.com/abc"],
    ["*.ggpht.com", "https://yt3.ggpht.com/logo"],
    ["company subdomain", "https://cdn.vigorlaunchpad.com/logo.png"],
  ])("keeps %s", (_n, src) => {
    expect(okCo(`<img src="${src}">`).html).toBe(`<img src="${src}">`);
  });
});

describe("Fix round 1 — M1: image size minimum 16", () => {
  it("drops width/height under 16 (attribute and CSS), keeps 16", () => {
    expect(okCo(`<img src="${LOGO}" width="1" height="15">`).html).toBe(`<img src="${LOGO}">`);
    expect(okCo(`<img src="${LOGO}" width="16" height="16">`).html).toBe(`<img src="${LOGO}" width="16" height="16">`);
    expect(okCo(`<img src="${LOGO}" style="width: 1px; height: 15px">`).html).toBe(`<img src="${LOGO}">`);
    expect(okCo(`<img src="${LOGO}" style="width: 16px">`).html).toBe(`<img src="${LOGO}" style="width: 16px">`);
  });
});

describe("Fix round 1 — I2/M2: colours and box offsets", () => {
  it.each(["inherit", "currentcolor", "currentColor", "initial", "unset", "var(--x)", "nonsense", "rgba(0,0,0,0.01)", "#0008"])(
    "background-color: %s is dropped, and white text on it is dropped too",
    (bg) => {
      expect(okCo(`<td style="background-color: ${bg}; color: white">x</td>`).html).toBe("<td>x</td>");
    },
  );

  it("near-white background with white text: both dropped (dark default text on white remains)", () => {
    expect(okCo('<td style="background-color: #fffffe; color: #fff">x</td>').html).toBe("<td>x</td>");
    // Without its own colour, the near-white background is fine for the inherited dark text.
    expect(okCo('<td style="background-color: #fffffe">x</td>').html).toBe('<td style="background-color: #fffffe">x</td>');
  });

  it("colours are compared by value, not by string (black on #000)", () => {
    expect(okCo('<td style="background-color: #000; color: #fff"><span style="color: black">x</span></td>').html).toBe(
      '<td style="background-color: #000; color: #fff"><span>x</span></td>',
    );
    expect(okCo('<td style="background-color: rgb(0 0 0); color: #fff"><span style="color: hsl(0 0% 0%)">x</span></td>').html).toBe(
      '<td style="background-color: rgb(0 0 0); color: #fff"><span>x</span></td>',
    );
  });

  it.each(["rgb(255 255 255)", "rgb(255 255 255 / 1)", "hsl(0 0% 100%)", "hsla(0, 0%, 100%, 1)", "#ccc", "rgb(100% 100% 100%)"])(
    "low-contrast text on the default white background is dropped: %s",
    (c) => {
      expect(okCo(`<span style="color: ${c}">x</span>`).html).toBe("<span>x</span>");
    },
  );

  it("readable colours are kept in every syntax", () => {
    for (const c of ["#222", "#2228", "rgb(34 34 34)", "rgba(34,34,34,0.9)", "hsl(210 50% 30%)", "hsl(210deg, 50%, 30%)", "navy", "rgb(242,101,34)"]) {
      expect(okCo(`<span style="color: ${c}">x</span>`).html).toBe(`<span style="color: ${c}">x</span>`);
    }
  });

  it("text colour is checked against the nearest kept ancestor background", () => {
    expect(okCo('<table style="background-color: #111; color: #eee"><tbody><tr><td><span style="color: #fff">x</span></td></tr></tbody></table>').html).toBe(
      '<table style="background-color: #111; color: #eee"><tbody><tr><td><span style="color: #fff">x</span></td></tr></tbody></table>',
    );
    // A dropped (translucent) inner background does not count: the dark outer one does.
    expect(
      okCo('<table style="background-color: #111; color: #eee"><tbody><tr><td style="background-color: rgba(255,255,255,0.5)"><span style="color: #fff">x</span></td></tr></tbody></table>').html,
    ).toBe('<table style="background-color: #111; color: #eee"><tbody><tr><td><span style="color: #fff">x</span></td></tr></tbody></table>');
  });

  it.each([
    "padding-left: 9999px",
    "margin-left: 9999px",
    "padding: 101px",
    "margin: 0 0 0 200px",
    "padding: 10em",
    "margin: 0 auto",
    "padding: 5%",
    "margin-top: -1px",
    "padding: 1px 2px 3px 4px 5px",
  ])("drops %s", (decl) => {
    expect(okCo(`<div style="${decl}">x</div>`).html).toBe("<div>x</div>");
  });

  it("keeps px box offsets from 0 to 100", () => {
    expect(okCo('<div style="padding: 0 12px 0 100px; margin: 0; margin-top: 2.5px">x</div>').html).toBe(
      '<div style="padding: 0 12px 0 100px; margin: 0; margin-top: 2.5px">x</div>',
    );
  });
});

describe("Fix round 2", () => {
  it("R1: a dark background under the inherited default text colour (#222) is dropped", () => {
    expect(okCo('<td style="background-color:#000">hidden</td>').html).toBe("<td>hidden</td>");
    expect(okCo('<td style="background-color:#111; padding: 2px">hidden</td>').html).toBe('<td style="padding: 2px">hidden</td>');
  });

  it("R1: a background matching the inherited (white) text colour is dropped", () => {
    expect(okCo('<div style="background-color:#000;color:#fff"><span style="background-color:#fff">hidden</span></div>').html).toBe(
      '<div style="background-color: #000; color: #fff"><span>hidden</span></div>',
    );
  });

  it("R1: a dark band with its own readable text colour is kept, and its children inherit that colour", () => {
    expect(okCo('<td style="background-color: #111; color: #fff"><span style="background-color: #333">ok</span></td>').html).toBe(
      '<td style="background-color: #111; color: #fff"><span style="background-color: #333">ok</span></td>',
    );
  });

  it("R2: any declaration with !important is dropped (so a later background cannot be misread)", () => {
    expect(okCo('<div style="background-color:#fff !important; background-color:#000; color:#fff">x</div>').html).toBe(
      '<div style="background-color: #000; color: #fff">x</div>',
    );
    expect(okCo('<span style="color: #222 !important; font-weight: bold!IMPORTANT; font-style: italic">x</span>').html).toBe(
      '<span style="font-style: italic">x</span>',
    );
  });

  it("R3: vertical-align accepts only keywords", () => {
    for (const k of ["top", "middle", "bottom", "baseline", "text-top", "text-bottom", "TOP"]) {
      expect(okCo(`<td style="vertical-align: ${k}">x</td>`).html).toBe(`<td style="vertical-align: ${k}">x</td>`);
    }
    for (const v of ["-9999px", "10px", "super", "50%", "sub"]) {
      expect(okCo(`<td style="vertical-align: ${v}">x</td>`).html).toBe("<td>x</td>");
    }
  });

  it("R4: elements nested more than 20 levels deep are unwrapped, keeping their text", () => {
    const html = okCo(`${"<span>".repeat(25)}deep${"</span>".repeat(25)}`).html;
    expect(html).toBe(`${"<span>".repeat(20)}deep${"</span>".repeat(20)}`);
    expect(okCo(`${"<b>".repeat(21)}x${"</b>".repeat(21)}`).text).toBe("x");
  });

  it("R4: cumulative left/top margin + padding down the tree is capped at 200px", () => {
    const html = okCo(`${'<div style="margin-left: 100px">'.repeat(5)}x${"</div>".repeat(5)}`).html;
    expect(html).toBe(`${'<div style="margin-left: 100px">'.repeat(2)}${"<div>".repeat(3)}x${"</div>".repeat(5)}`);
    // Shorthand: top is the 1st value, left the 4th (else 2nd, else 1st); padding and margin add up.
    expect(okCo('<div style="padding: 100px"><div style="margin: 0 0 0 100px; padding-top: 100px"><div style="padding: 1px">x</div></div></div>').html).toBe(
      '<div style="padding: 100px"><div style="margin: 0 0 0 100px; padding-top: 100px"><div>x</div></div></div>',
    );
    // Siblings do not add up; right and bottom do not count.
    expect(okCo('<div style="margin-left: 100px">a</div><div style="margin-left: 100px; margin-right: 100px"><div style="margin-bottom: 100px; margin-left: 100px">b</div></div>').html).toBe(
      '<div style="margin-left: 100px">a</div><div style="margin-left: 100px; margin-right: 100px"><div style="margin-bottom: 100px; margin-left: 100px">b</div></div>',
    );
  });

  it("R5: height and line-height capped at 600px; width and max-width at 1000px or 100%", () => {
    const keep = ["height: 600px", "line-height: 600px", "line-height: 1.4", "line-height: 3", "width: 1000px", "max-width: 100%", "width: 50%", "height: 450pt", "width: auto", "line-height: normal"];
    for (const d of keep) expect(okCo(`<div style="${d}">x</div>`).html).toBe(`<div style="${d}">x</div>`);
    const drop = ["height: 601px", "height: 99999px", "line-height: 9999px", "line-height: 4", "line-height: 40em", "width: 1001px", "max-width: 101%", "width: 100em", "height: 20", "width: 300"];
    for (const d of drop) expect(okCo(`<div style="${d}">x</div>`).html).toBe("<div>x</div>");
  });
});
