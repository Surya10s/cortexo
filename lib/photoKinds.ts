/** What a gallery photo shows. Stored at the start of the photo's alt text ("Close-up: Wooden Sudoku"), so no database change is needed. */
export const PHOTO_KINDS = {
  use: { label: "In use", hint: "a child playing, hands or home setting" },
  detail: { label: "Close-up", hint: "wood grain, paint, joints" },
  size: { label: "Size guide", hint: "next to a hand or ruler" },
  box: { label: "In the box", hint: "every piece laid out" },
} as const;
export type PhotoKind = keyof typeof PHOTO_KINDS;
export const isPhotoKind = (v: string | null | undefined): v is PhotoKind => !!v && v in PHOTO_KINDS;

export const photoAlt = (kind: string | undefined, name: string, n: number) =>
  isPhotoKind(kind) ? `${PHOTO_KINDS[kind].label}: ${name}` : `${name}, photo ${n}`;

export function photoKind(alt?: string | null): PhotoKind | null {
  const hit = (Object.keys(PHOTO_KINDS) as PhotoKind[]).find((k) => alt?.startsWith(`${PHOTO_KINDS[k].label}: `));
  return hit ?? null;
}
