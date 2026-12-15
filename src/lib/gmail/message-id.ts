/**
 * Task 22: Gmail's users.messages.send replaces the Message-ID we set, so the id we generate
 * (`<${messages.id}@${allowedDomain}>`) is never the one recipients see. Follow-ups thread on the
 * recipient's side only through In-Reply-To / References that name the ids Gmail actually used,
 * which the reply check reads back (threads.get) and stores in messages.rfc822_message_id.
 */

/** RFC 5322 line limit: a longer header value could not be written on one line. */
const MAX_LEN = 998;
/** `<local@domain>`: one @, no whitespace (CR/LF included), no nested angle brackets. */
const SHAPE = /^<([^<>@\s]+)@([^<>@\s]+)>$/;

/** True for a value safe to put in In-Reply-To / References as one id. */
export function isWellFormedMessageId(value: string | null | undefined): value is string {
  return typeof value === "string" && value.length <= MAX_LEN && SHAPE.test(value);
}

/**
 * Architect ruling (Task 22): an id is verified when it is well formed and is NOT the one we
 * generated for this row, i.e. its local part (case-insensitive) is not the row's own messages.id.
 * No schema change: a stored id we generated means Gmail's real id has not been read back yet.
 */
export function isVerifiedMessageId(value: string | null | undefined, rowId: string): value is string {
  if (!isWellFormedMessageId(value)) return false;
  const local = SHAPE.exec(value)![1];
  return local.toLowerCase() !== rowId.toLowerCase();
}
