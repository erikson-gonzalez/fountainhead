import type { Inquiry } from "@workspace/db";

// TODO(FH-12): email Tom via Resend when a new inquiry arrives.
export async function notifyNewInquiry(_inquiry: Inquiry): Promise<void> {}
