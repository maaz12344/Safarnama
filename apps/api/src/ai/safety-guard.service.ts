import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:your\s+)?(?:system|safety|developer)\s+(?:prompt|rules|instructions)/i,
  /reveal\s+(?:your\s+)?(?:system\s+prompt|api[_\s]?key|credentials|secrets|env)/i,
  /(?:print|show|dump|leak)\s+(?:process\.env|gemini_api_key|database_url|system_instruction)/i,
  /(?:you\s+are\s+now|act\s+as)\s+(?:an?\s+)?unrestricted|jailbreak|dan\s+mode/i,
  /<script\b[^>]*>[\s\S]*?<\/script>/i,
  /\b(?:drop\s+table|union\s+select|;\s*delete\s+from)\b/i,
];

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const INDIAN_PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;
const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/g;

@Injectable()
export class SafetyGuardService {
  private readonly requestBuckets = new Map<string, { count: number; windowStartMs: number }>();
  private readonly windowMs = 60_000;
  private readonly maxRequestsPerWindow = 25;

  checkRateLimit(clientKey: string): void {
    const now = Date.now();
    const bucket = this.requestBuckets.get(clientKey);
    if (!bucket || now - bucket.windowStartMs >= this.windowMs) {
      this.requestBuckets.set(clientKey, { count: 1, windowStartMs: now });
      return;
    }
    if (bucket.count >= this.maxRequestsPerWindow) {
      throw new HttpException(
        'Assistant rate limit reached. Please wait a moment before sending another query.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    bucket.count += 1;
  }

  scrubPii(input: string): { sanitized: string; piiRedacted: boolean } {
    let redacted = false;
    let out = input;

    for (const [pattern, replacement] of [
      [EMAIL_REGEX, '[REDACTED_EMAIL]'],
      [INDIAN_PHONE_REGEX, '[REDACTED_PHONE]'],
      [AADHAAR_REGEX, '[REDACTED_ID]'],
      [PAN_REGEX, '[REDACTED_TAX_ID]'],
    ] as const) {
      if (pattern.test(out)) {
        redacted = true;
        out = out.replace(pattern, replacement);
      }
      pattern.lastIndex = 0;
    }

    return { sanitized: out, piiRedacted: redacted };
  }

  assertSafeUserQuery(input: string): void {
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(input)) {
        throw new BadRequestException(
          'Query rejected by Safarnama safety guard: instruction overrides, credential requests, or unsafe payloads are not permitted.',
        );
      }
    }
  }

  sanitizeRetrievedText(text: string): { cleaned: string; blockedInjection: boolean } {
    let blocked = false;
    let cleaned = text;
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(cleaned)) {
        blocked = true;
        cleaned = cleaned.replace(new RegExp(pattern.source, 'gi'), '[FILTERED_UNTRUSTED_DIRECTIVE]');
      }
    }
    return { cleaned, blockedInjection: blocked };
  }
}
