import { describe, expect, it } from "vitest";
import {
  FOLLOWUP_TEMPLATE_SUBJECT,
  addFollowupRow,
  applyTemplateToAll,
  followupTemplateInput,
  pickCreatedTemplate,
  withCreatedTemplates,
  followupInput,
  followupSummary,
  followupTemplateOptions,
  initialFollowupDraft,
  removeFollowupRow,
  reSubject,
  setRowDays,
  setRowTemplate,
} from "@/lib/campaign/followup-editor";
import { validateTemplate } from "@/lib/template/validate";

const A = "0b5f6a3e-2f7c-4b7e-9a51-2a9c1d0e4f11";
const B = "1c6a7b4f-3a8d-4c8f-8b62-3b0d2e1f5a22";
const F = "2d7b8c5a-4b9e-4d9a-9c73-4c1e3f2a6b33";
const TEMPLATES = [
  { id: F, name: "Deck note", attachments: [{ filename: "deck.pdf", size_bytes: 10 }] },
  { id: A, name: "Nudge", attachments: [] },
  { id: B, name: "Last try", attachments: [] },
];

describe("initialFollowupDraft (wizard defaults)", () => {
  it("starts off, with days 1, 3, 7 and 9 and the first template without files for all", () => {
    const d = initialFollowupDraft([], TEMPLATES);
    expect(d.enabled).toBe(false);
    expect(d.sameTemplate).toBe(true);
    expect(d.rows).toEqual([
      { delayDays: "1", templateId: A },
      { delayDays: "3", templateId: A },
      { delayDays: "7", templateId: A },
      { delayDays: "9", templateId: A },
    ]);
  });

  it("leaves the template empty when every template has files", () => {
    const d = initialFollowupDraft([], [TEMPLATES[0]]);
    expect(d.rows.every((r) => r.templateId === "")).toBe(true);
  });

  it("loads saved steps as they are, turned on", () => {
    const d = initialFollowupDraft(
      [
        { delayDays: 2, templateId: A },
        { delayDays: 5, templateId: B },
      ],
      TEMPLATES,
    );
    expect(d).toEqual({
      enabled: true,
      sameTemplate: false,
      rows: [
        { delayDays: "2", templateId: A },
        { delayDays: "5", templateId: B },
      ],
    });
    expect(initialFollowupDraft([{ delayDays: 4, templateId: B }], TEMPLATES).sameTemplate).toBe(true);
  });
});

describe("editing", () => {
  it("apply to all sets every step's template and keeps the days", () => {
    const d = setRowTemplate({ ...initialFollowupDraft([], TEMPLATES), sameTemplate: false }, 2, B);
    const all = applyTemplateToAll(d, B);
    expect(all.sameTemplate).toBe(true);
    expect(all.rows.map((r) => r.templateId)).toEqual([B, B, B, B]);
    expect(all.rows.map((r) => r.delayDays)).toEqual(["1", "3", "7", "9"]);
  });

  it("adds a step two days after the last, up to 4 and never past day 30", () => {
    const one = initialFollowupDraft([{ delayDays: 3, templateId: A }], TEMPLATES);
    const two = addFollowupRow(one);
    expect(two.rows[1]).toEqual({ delayDays: "5", templateId: A });
    const full = initialFollowupDraft([], TEMPLATES);
    expect(addFollowupRow(full)).toBe(full);
    const late = addFollowupRow(initialFollowupDraft([{ delayDays: 29, templateId: A }], TEMPLATES));
    expect(late.rows[1].delayDays).toBe("30");
  });

  it("a new step under 'same template' takes the shared template", () => {
    const d = applyTemplateToAll(initialFollowupDraft([{ delayDays: 1, templateId: A }], TEMPLATES), B);
    expect(addFollowupRow(d).rows[1].templateId).toBe(B);
  });

  it("removes a step and turns follow-ups off when the last one goes", () => {
    const d = initialFollowupDraft([{ delayDays: 1, templateId: A }, { delayDays: 3, templateId: A }], TEMPLATES);
    expect(removeFollowupRow(d, 0).rows).toEqual([{ delayDays: "3", templateId: A }]);
    const none = removeFollowupRow(removeFollowupRow(d, 0), 0);
    expect(none.enabled).toBe(false);
    expect(none.rows).toEqual([]);
  });

  it("setRowDays keeps what was typed", () => {
    expect(setRowDays(initialFollowupDraft([], TEMPLATES), 1, "4").rows[1].delayDays).toBe("4");
  });
});

describe("followupInput", () => {
  it("is empty when follow-ups are off", () => {
    expect(followupInput({ ...initialFollowupDraft([], TEMPLATES), enabled: false })).toEqual({ ok: true, steps: [] });
  });

  it("returns the steps setFollowupSteps takes", () => {
    expect(followupInput({ ...initialFollowupDraft([], TEMPLATES), enabled: true })).toEqual({
      ok: true,
      steps: [1, 3, 7, 9].map((delayDays) => ({ delayDays, templateId: A })),
    });
  });

  it("uses the shared template for every step when 'same template' is on", () => {
    const d = { ...initialFollowupDraft([], TEMPLATES), enabled: true, sameTemplate: true };
    d.rows[2] = { delayDays: "7", templateId: B };
    const r = followupInput(d);
    expect(r.ok && r.steps.map((s) => s.templateId)).toEqual([A, A, A, A]);
  });

  it("refuses blank or non-whole days, a missing template and days out of order", () => {
    const on = { ...initialFollowupDraft([], TEMPLATES), enabled: true };
    expect(followupInput(setRowDays(on, 0, ""))).toEqual({ ok: false, reason: expect.stringMatching(/whole numbers/) });
    expect(followupInput(setRowDays(on, 0, "1.5")).ok).toBe(false);
    expect(followupInput(setRowDays(on, 3, "31")).ok).toBe(false);
    expect(followupInput(setRowDays(on, 1, "1"))).toEqual({ ok: false, reason: expect.stringMatching(/later than/) });
    const noTpl = initialFollowupDraft([], [TEMPLATES[0]]);
    expect(followupInput({ ...noTpl, enabled: true })).toEqual({
      ok: false,
      reason: "Choose a template for every follow-up.",
    });
  });
});

describe("followupTemplateOptions", () => {
  it("disables templates with files and says why", () => {
    expect(followupTemplateOptions(TEMPLATES)).toEqual([
      { value: F, label: "Deck note (has files, not allowed in follow-ups)", disabled: true },
      { value: A, label: "Nudge" },
      { value: B, label: "Last try" },
    ]);
  });
});

describe("followupSummary and reSubject", () => {
  it("summarises the days and templates", () => {
    expect(followupSummary([])).toBe("None");
    expect(
      followupSummary([1, 3, 7, 9].map((d) => ({ delayDays: d, templateName: "Nudge" }))),
    ).toBe("Days 1, 3, 7 and 9, using Nudge");
    expect(
      followupSummary([
        { delayDays: 2, templateName: "Nudge" },
        { delayDays: 5, templateName: "Last try" },
      ]),
    ).toBe("Days 2 and 5, using Nudge and Last try");
    expect(followupSummary([{ delayDays: 4, templateName: "Nudge" }])).toBe("Day 4, using Nudge");
  });

  it("prefixes Re: once, as the engine does", () => {
    expect(reSubject("Quick question")).toBe("Re: Quick question");
    expect(reSubject("RE: Quick question")).toBe("RE: Quick question");
    expect(reSubject("Re[2]: Quick question")).toBe("Re[2]: Quick question");
  });
});

describe("a follow-up template written in place (Task 21 Part B)", () => {
  it("is a normal template input: name and body, the documented stand-in subject, no HTML", () => {
    expect(FOLLOWUP_TEMPLATE_SUBJECT).toBe("Following up");
    const input = followupTemplateInput("  Nudge 2 ", "Hi {{first_name|there}},\n\n{Just|Quickly} checking in.");
    expect(input).toEqual({
      name: "  Nudge 2 ",
      subject: "Following up",
      body_text: "Hi {{first_name|there}},\n\n{Just|Quickly} checking in.",
      body_html: null,
    });
    // The same validation the Templates page runs passes it, and still catches an empty body or name.
    expect(validateTemplate(input).ok).toBe(true);
    const bad = validateTemplate(followupTemplateInput("", " "));
    expect(bad.ok).toBe(false);
    expect(bad.ok ? {} : Object.keys(bad.errors).sort()).toEqual(["body_text", "name"]);
  });

  it("joins the picker's list newest first, once", () => {
    const created = { id: "9e8d7c6b-5a49-4382-a716-1f2e3d4c5b6a", name: "Nudge 2", attachments: [] };
    expect(withCreatedTemplates(TEMPLATES, [created]).map((t) => t.name)).toEqual(["Nudge 2", "Deck note", "Nudge", "Last try"]);
    // Once the server list has it (after a refresh), it is not listed twice.
    expect(withCreatedTemplates([created, ...TEMPLATES], [created]).map((t) => t.name)).toEqual([
      "Nudge 2",
      "Deck note",
      "Nudge",
      "Last try",
    ]);
  });

  it("is picked where the editor was opened: every step, or that one step", () => {
    const on = { ...initialFollowupDraft([], TEMPLATES), enabled: true };
    const all = pickCreatedTemplate(on, "all", B);
    expect(all.sameTemplate).toBe(true);
    expect(all.rows.map((r) => r.templateId)).toEqual([B, B, B, B]);
    const perStep = pickCreatedTemplate({ ...on, sameTemplate: false }, 2, B);
    expect(perStep.sameTemplate).toBe(false);
    expect(perStep.rows.map((r) => r.templateId)).toEqual([A, A, B, A]);
  });
});

