/** Dictionary keys are the English text with whitespace collapsed. */
export function normKey(s: string): string {
  return s.replace(/\s+/g, ' ').trim()
}

export type Dictionary = Record<string, string>
