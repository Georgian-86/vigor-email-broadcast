import type { ThreadReplyState } from "@/lib/gmail/client";

/**
 * For fake Senders in tests that never send attachments (Task 14 added the media methods).
 * The reply check (Task 19) answers "none" (thread clear); override `threadReplyState` per test.
 */
export const NO_MEDIA = {
  sendMime: async (): Promise<never> => {
    throw new Error("unused: media send");
  },
  createDraftMime: async (): Promise<never> => {
    throw new Error("unused: media draft");
  },
  threadReplyState: async (): Promise<ThreadReplyState> => "none",
};
