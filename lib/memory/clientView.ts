export type SharedItem = { id: string; text: string; createdAt?: string };

/** Only substantive, client-facing content is shown; short operational pointers are filtered out. */
export function visibleSummaries(items: SharedItem[]): SharedItem[] {
  return items.filter((item) => item.text.trim().length >= 40);
}
