import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  addressOf,
  isAutoReply,
  isBounceSender,
  isUnsubscribeSubject,
  ownWords,
  parseBounce,
  replyKeyword,
} from "@/lib/sync/classify";

const dsn = (name: string) => readFileSync(path.join(__dirname, "../fixtures/dsn", name), "utf8").replace(/\n/g, "\r\n");

describe("parseBounce", () => {
  it("Gmail 5.1.1: hard, recipient, our message id from a folded Message-ID header", () => {
    expect(parseBounce(dsn("gmail-hard.eml"), "vigor.test")).toEqual({
      kind: "hard",
      recipients: ["nobody@example.org"],
      originalMessageId: "0f8fad5b-d9cb-469f-a165-70867728950e",
    });
  });

  it("Gmail 4.4.1 delay: soft, id from text/rfc822-headers", () => {
    const b = parseBounce(dsn("gmail-delay.eml"), "vigor.test");
    expect(b).toMatchObject({ kind: "soft", recipients: ["slow@example.org"] });
    expect(b.originalMessageId).toBe("7c9e6679-7425-40de-944b-e07fc1f90ae7");
  });

  it("Outlook NDR 5.1.10: hard, recipients lower-cased and deduplicated, no id", () => {
    expect(parseBounce(dsn("outlook-ndr.eml"), "vigor.test")).toEqual({
      kind: "hard",
      recipients: ["gone@contoso.com"],
      originalMessageId: null,
    });
  });

  it("no delivery-status part: X-Failed-Recipients + failure subject = hard", () => {
    expect(parseBounce(dsn("header-only-failure.eml"), "vigor.test")).toMatchObject({
      kind: "hard",
      recipients: ["who@example.net"],
    });
  });

  it("2.0.0 relay notice is not a bounce", () => {
    expect(parseBounce(dsn("relay-notice.eml"), "vigor.test").kind).toBe("none");
  });

  it("no Status and no X-Failed-Recipients: unparsed", () => {
    expect(parseBounce("From: mailer-daemon@x.test\r\nSubject: hello\r\n\r\nbody", "vigor.test").kind).toBe("unparsed");
  });

  it("an id on another domain, or not a uuid, is not ours", () => {
    const raw = dsn("gmail-hard.eml").replace("70867728950e@vigor.test>", "70867728950e@evil.test>");
    expect(parseBounce(raw, "vigor.test").originalMessageId).toBeNull();
    expect(parseBounce("Message-ID: <not-a-uuid@vigor.test>", "vigor.test").originalMessageId).toBeNull();
  });

  it("a delay header without Status lines is soft", () => {
    const raw = "From: mailer-daemon@x\r\nX-Failed-Recipients: a@b.test\r\nSubject: Delivery delayed\r\n\r\n";
    expect(parseBounce(raw, "vigor.test").kind).toBe("soft");
  });
});

describe("isAutoReply", () => {
  it.each([
    [{ "auto-submitted": "auto-replied" }],
    [{ "auto-submitted": "auto-generated" }],
    [{ "x-autoreply": "yes" }],
    [{ "x-autorespond": "" }],
    [{ precedence: "bulk" }],
    [{ precedence: "auto_reply" }],
    [{ subject: "Automatic reply: Quick question" }],
    [{ subject: "Out of Office: back Monday" }],
    [{ subject: "Autoreply: away" }],
  ])("%j is automatic", (h) => {
    expect(isAutoReply(h)).toBe(true);
  });

  it.each([
    [{ "auto-submitted": "no", subject: "Re: Quick question" }],
    [{ subject: "Re: Quick question" }],
    [{ precedence: "list", "list-id": "<sales.contoso.com>", subject: "Re: Quick question" }],
  ])("%j is a human reply", (h) => {
    expect(isAutoReply(h)).toBe(false);
  });
});

describe("replyKeyword / ownWords", () => {
  it("ignores 'unsubscribe' in a Google Group footer below the prospect's words", () => {
    const text = [
      "Yes please, send the deck over.",
      "",
      "--",
      "You received this message because you are subscribed to the Google Groups \"Sales\" group.",
      "To unsubscribe from this group and stop receiving emails from it, send an email to sales+unsubscribe@acme.com.",
    ].join("\n");
    expect(replyKeyword(text)).toBeNull();
  });

  it("ignores a group footer even without the signature delimiter", () => {
    expect(
      replyKeyword("Sounds good.\nYou received this message because you are subscribed to the Google Groups \"x\" group.\nTo unsubscribe from this group, send an email to x+unsubscribe@acme.com."),
    ).toBeNull();
  });

  it("ignores a signature disclaimer that mentions unsubscribing", () => {
    expect(replyKeyword("Let's talk Thursday.\n-- \nAsha Rao | Acme\nTo unsubscribe from our newsletter visit acme.com/prefs")).toBeNull();
  });

  it("still honours an opt-out the prospect wrote above the signature", () => {
    expect(replyKeyword("Please remove me from your list.\n-- \nAsha")).toBe("unsubscribe");
  });

  it("strips our footer quoted with a curly apostrophe", () => {
    expect(replyKeyword("Interested!\nIf you\u2019d rather not hear from me, unsubscribe here: https://x.test/u/abc")).toBeNull();
  });

  const quotedFooter =
    "Sounds great, let's talk Tuesday.\n\nOn Mon, Dec 7, 2026 at 10:00 AM Rita Rep <rita@vigor.test> wrote:\n> Hi Asha,\n> If you'd rather not hear from me, unsubscribe here: https://app.test/u/abc.def\n> 1 Main St";

  it("a positive reply quoting our footer has no keyword", () => {
    expect(replyKeyword(quotedFooter)).toBeNull();
  });

  it("our footer pasted without quote markers is still ignored", () => {
    expect(replyKeyword("Yes please.\nIf you'd rather not hear from me, unsubscribe here: https://app.test/u/x")).toBeNull();
  });

  it("'On … wrote:' split across two lines ends the prospect's words", () => {
    expect(ownWords("Great\nOn Mon, Dec 7, 2026 at 10:00 AM Rita Rep <rita@vigor.test>\nwrote:\nunsubscribe")).toBe("Great");
  });

  it("Outlook header block ends the prospect's words", () => {
    expect(replyKeyword("Interested!\n________________________________\nFrom: Rita\nSubject: unsubscribe")).toBeNull();
    expect(replyKeyword("Interested!\n\nFrom: Rita Rep\nSent: Monday\nunsubscribe")).toBeNull();
  });

  it.each([
    ["Please unsubscribe me.", "unsubscribe"],
    ["remove me from your list", "unsubscribe"],
    ["Stop emailing me", "unsubscribe"],
    ["Thanks but we're not interested.", "not_interested"],
    ["Not interested, and please unsubscribe", "unsubscribe"],
    ["We resubscribed last year", null],
  ])("%s -> %s", (text, kw) => {
    expect(replyKeyword(text)).toBe(kw);
  });

  it("only the first 4 KB count", () => {
    expect(replyKeyword(`${"a ".repeat(2100)}unsubscribe`)).toBeNull();
  });
});

describe("small helpers", () => {
  it("addressOf", () => {
    expect(addressOf("Asha <Asha@Acme.COM>")).toBe("asha@acme.com");
    expect(addressOf("asha@acme.com")).toBe("asha@acme.com");
    expect(addressOf("no address")).toBeNull();
    expect(addressOf(undefined)).toBeNull();
  });
  it("isBounceSender", () => {
    expect(isBounceSender("Mail Delivery Subsystem <mailer-daemon@googlemail.com>")).toBe(true);
    expect(isBounceSender("postmaster@contoso.com")).toBe(true);
    expect(isBounceSender("asha@acme.com")).toBe(false);
  });
  it("isUnsubscribeSubject", () => {
    expect(isUnsubscribeSubject("unsubscribe")).toBe(true);
    expect(isUnsubscribeSubject("Re: Unsubscribe")).toBe(true);
    expect(isUnsubscribeSubject("Re: Quick question")).toBe(false);
  });
});
