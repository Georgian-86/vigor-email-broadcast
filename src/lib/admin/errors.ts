/** Field-level problems an admin can fix; messages are safe to show. */
export class AdminValidationError extends Error {
  readonly errors: Record<string, string>;
  constructor(errors: Record<string, string>) {
    super(Object.values(errors)[0] ?? "Invalid input");
    this.name = "AdminValidationError";
    this.errors = errors;
  }
}
