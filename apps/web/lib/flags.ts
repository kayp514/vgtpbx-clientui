/**
 * Chat in the calls and chat app. Off until the messaging epic replaces the
 * dev-vogat-v1 chat API with the messaging schema (VGT-91).
 */
export const CHAT_ENABLED = process.env.NEXT_PUBLIC_FEATURE_CHAT === "true";
