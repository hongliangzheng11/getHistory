/** The two explicitly adjudicated duplicate records. No name-based merging:
 * 春秋孙武 and 晚清近代孙武 are different people.
 */
export const PERSON_ID_ALIASES = {
  'person-me-meng-chang': 'person-meng-chang',
  'person-me-yeli-renrong': 'person-yeli-renrong',
} as const;

export function canonicalPersonId(id: string): string {
  return Object.prototype.hasOwnProperty.call(PERSON_ID_ALIASES,id)
    ? PERSON_ID_ALIASES[id as keyof typeof PERSON_ID_ALIASES] : id;
}
export function canonicalPersonSlug(slug: string): string {
  return canonicalPersonId('person-'+slug).slice(7);
}
