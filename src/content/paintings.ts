/**
 * Church paintings used on the website (NLTAG_Artwork, approved by the owner). Two crops of each
 * live in public/images/site: `<name>-wide_{480,1120}.webp` (16:9) and `<name>-square_{480,800}.webp`.
 * They are decoration on cards (empty alt text): the title beside them says what the card is.
 * Pictures still waiting for approval, and the church entrance, are not used.
 */
export const paintingNames = ["house", "calf", "hill", "sister", "lamb", "storm", "son", "david", "xmas", "ruth", "stones", "sower"] as const;
export type PaintingName = (typeof paintingNames)[number];

/** Picture of a card: a church painting, or an uploaded picture of a published record. */
export type CardPicture =
  | { kind: "painting"; name: PaintingName }
  /** `staff`: from the staff-only address, for previews of unpublished work. */
  | { kind: "upload"; assetId: string; alt: string; staff?: true };

export const painting = (name: PaintingName): CardPicture => ({ kind: "painting", name });

/**
 * A steady choice for a record without its own picture: the same record always gets the same
 * painting, and neighbours usually differ.
 */
export function paintingFor(id: string): CardPicture {
  let sum = 0;
  for (const ch of id) sum = (sum * 31 + ch.codePointAt(0)!) % 9973;
  return painting(paintingNames[sum % paintingNames.length]!);
}
