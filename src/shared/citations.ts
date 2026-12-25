// The assistant cuts long sections into parts and names them "1926.502(c) (part 1)" or
// "第563条第1項 (part 1)". The part is an internal detail: a reader wants the section.
const PART_SUFFIX = /\s*\(part \d+\)\s*$/

export function displayCitation(citation: string): string {
  return citation.replace(PART_SUFFIX, '').trim()
}

// The citations as a reader should see them: without the part, and each section once.
export function displayCitations(citations: readonly string[]): string[] {
  return [...new Set(citations.map(displayCitation))]
}
