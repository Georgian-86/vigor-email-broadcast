/**
 * Task 21 Part B: the subject stored on a template written from the follow-ups editor. The
 * templates table needs a subject (validateTemplate: "Add a subject line."), but a follow-up never
 * sends its own: it goes out as "Re: <first email's subject>". "Following up" is plain if the
 * template is later picked as a first email; the wizard then warns (lintTemplate, firstEmail) and
 * the Templates list marks it "Follow-up".
 */
export const FOLLOWUP_TEMPLATE_SUBJECT = "Following up";

export const isFollowupTemplateSubject = (subject: string) => subject.trim() === FOLLOWUP_TEMPLATE_SUBJECT;

export const FOLLOWUP_SUBJECT_AS_FIRST_EMAIL =
  "This template was written as a follow-up. Give it a real subject before using it as a first email.";
