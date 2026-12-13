const buckets = new Map<string, { count: number; resetAt: number }>();

/** Small in-process fixed-window limiter. Serverless instances each keep their own window. */
export function rateLimit(key: string, limit = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
}

export const MAX_NOTES_CHARS = 20_000;
export const MAX_BODY_BYTES = 200_000;
