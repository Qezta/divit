/**
 * Detects when a chat visitor wants to meet, hire, or talk to Divit,
 * so the chatbot can hand off to the Cal.com booking popup.
 * Deliberately conservative: a false positive only shows an extra button.
 */
const BOOKING_PATTERNS: RegExp[] = [
  /\b(book|schedule|set ?up|arrange|organi[sz]e)\b.{0,30}\b(call|meeting|chat|time|slot|session|interview|demo)\b/i,
  /\b(call|meeting|chat|interview)\b.{0,20}\bwith (him|divit)\b/i,
  /\b(meet|talk|speak|chat|connect) (with|to) (him|divit)\b/i,
  /\b(hire|hiring|recruit|contract|freelance|consult)/i,
  /\b(availability|available for|free (time|slot)|calendar|cal\.com)\b/i,
  /\bget in touch\b/i,
  /\bhow (can|do) i (reach|contact)\b/i,
];

export function wantsToBook(text: string): boolean {
  return BOOKING_PATTERNS.some((pattern) => pattern.test(text));
}

/** Whether an assistant reply itself points the visitor at booking a call. */
export function mentionsBooking(text: string): boolean {
  return /\bbook (a|an) (call|meeting|time|slot)\b/i.test(text);
}
