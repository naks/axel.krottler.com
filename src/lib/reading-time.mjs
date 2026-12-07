/** Minutes to read, at 220 words a minute, rounded up, at least 1. */
export function readingTime(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}
