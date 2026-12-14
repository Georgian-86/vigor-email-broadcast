/** For fake Senders in tests that never send attachments (Task 14 added the media methods). */
export const NO_MEDIA = {
  sendMime: async (): Promise<never> => {
    throw new Error("unused: media send");
  },
  createDraftMime: async (): Promise<never> => {
    throw new Error("unused: media draft");
  },
  threadReplyState: async (): Promise<never> => {
    throw new Error("unused: reply check");
  },
};
