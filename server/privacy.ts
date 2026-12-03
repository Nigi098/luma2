export interface ScrubResult {
  scrubbedText: string;
  redactionCount: number;
  redactedCategories: string[];
}

/**
 * Scrubs obvious Ethiopian and international PII (phone numbers, emails, ID numbers,
 * explicit street/kebele/house identifiers) before sending survivor text to external AI APIs.
 */
export function scrubPii(input: string): ScrubResult {
  let scrubbed = input;
  let redactionCount = 0;
  const categories = new Set<string>();

  const replaceAndCount = (
    pattern: RegExp,
    replacement: string,
    category: string
  ) => {
    scrubbed = scrubbed.replace(pattern, () => {
      redactionCount += 1;
      categories.add(category);
      return replacement;
    });
  };

  // Emails
  replaceAndCount(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    '[REDACTED_EMAIL]',
    'email'
  );

  // Ethiopian phone numbers: +251 9X/7X, 00251..., 251..., 09..., 07...
  replaceAndCount(
    /(?:\+?251|00251|0)[\s.-]?(?:9|7)\d(?:[\s.-]?\d){7}\b/g,
    '[REDACTED_PHONE]',
    'phone'
  );

  // General international phone numbers (8 to 15 digits with separators)
  replaceAndCount(
    /(?:\+\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/g,
    '[REDACTED_PHONE]',
    'phone'
  );

  // Ethiopian Fayda / National ID / Kebele ID / Passport numbers (e.g. 12-16 digits or ID: XXXX)
  replaceAndCount(
    /\b(?:fayda|kebele|id|passport|tin|fan)\s*(?:no|number|#|:)?\s*[A-Z0-9-]{5,18}\b/gi,
    '[REDACTED_ID]',
    'id_number'
  );
  replaceAndCount(/\b\d{12,16}\b/g, '[REDACTED_ID]', 'id_number');

  // Explicit house numbers / woreda / kebele house labels
  replaceAndCount(
    /\b(?:house\s*(?:no\.?|number|#)?|h\.?no\.?)\s*\d{1,5}[A-Za-z]?\b/gi,
    '[REDACTED_ADDRESS]',
    'address'
  );

  // Self-introduced full names ("my name is X Y", "I am X Y", "ስሜ X ነው")
  replaceAndCount(
    /\b(?:my name is|i am called)\s+[A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20}){0,2}\b/gi,
    '[REDACTED_NAME]',
    'name'
  );

  return {
    scrubbedText: scrubbed,
    redactionCount,
    redactedCategories: Array.from(categories),
  };
}

/**
 * Wraps untrusted user text inside clear XML-style delimiters so it is strictly
 * treated as data rather than instructions.
 */
export function wrapUntrustedText(label: string, text: string): string {
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '_');
  const sanitized = text.replace(/<\/?untrusted_[^>]*>/gi, '[delimiter]');
  return `<${safeLabel}>\n${sanitized}\n</${safeLabel}>`;
}
