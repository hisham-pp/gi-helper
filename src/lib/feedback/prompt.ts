/**
 * When to ask for feedback after a GOOD export or 3 completed user scans, so it
 * doesn't nag: at most once every 3 days, and not at all within 30 days of this
 * browser sending feedback. Kept in localStorage; if storage is unavailable it
 * falls back safely.
 */

const STORAGE_KEY = "gi-feedback-prompt";
const SCAN_COUNT_KEY = "gi-user-scan-count";
export const SCAN_FEEDBACK_THRESHOLD = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
const ASK_EVERY_MS = 3 * DAY_MS;
const QUIET_AFTER_SENT_MS = 30 * DAY_MS;

interface PromptState {
  askedAt?: number;
  sentAt?: number;
}

function read(): PromptState {
  try {
    const state = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return state && typeof state === "object" ? (state as PromptState) : {};
  } catch {
    return {};
  }
}

function write(state: PromptState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or storage full: the prompt just shows again next time
  }
}

export function getUserScanCount(): number {
  try {
    if (typeof localStorage === "undefined") return 0;
    const raw = Number(localStorage.getItem(SCAN_COUNT_KEY));
    return Number.isInteger(raw) && raw > 0 ? raw : 0;
  } catch {
    return 0;
  }
}

export function incrementUserScanCount(): number {
  const next = getUserScanCount() + 1;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SCAN_COUNT_KEY, String(next));
    }
  } catch {
    // Private mode or storage full
  }
  return next;
}

export function shouldAskForFeedback(now = Date.now()): boolean {
  const { askedAt, sentAt } = read();
  if (sentAt !== undefined && now - sentAt < QUIET_AFTER_SENT_MS) return false;
  return askedAt === undefined || now - askedAt >= ASK_EVERY_MS;
}

export function shouldOfferScanFeedback(now = Date.now()): boolean {
  return getUserScanCount() >= SCAN_FEEDBACK_THRESHOLD && shouldAskForFeedback(now);
}

export function markFeedbackAsked(now = Date.now()): void {
  write({ ...read(), askedAt: now });
}

/** Called by the send form after any message is saved. */
export function markFeedbackSent(now = Date.now()): void {
  write({ ...read(), sentAt: now });
}
