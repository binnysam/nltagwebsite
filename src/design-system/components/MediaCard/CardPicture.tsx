import type { CardPicture as Picture } from "@/content/paintings";

const widths = { wide: [480, 1120], square: [480, 800] } as const;

export type PictureShape = keyof typeof widths;

/** The picture of a card or detail page: a church painting or song thumbnail (decoration), or an uploaded picture. */
export function CardPicture({ picture, shape, className, priority, sizes }: { picture: Picture; shape: PictureShape; className?: string; priority?: boolean; sizes: string }) {
  const upload = picture.kind === "upload";
  const [small, large] = upload ? [480, 960] : widths[shape];
  const file = picture.kind === "upload" ? "" : picture.kind === "song" ? `song-${picture.name}` : picture.name;
  const src = (w: number) => (upload ? picture.staff ? `/admin/media/${picture.assetId}` : `/content-image/${picture.assetId}/${w}` : `/images/site/${file}-${shape}_${w}.webp`);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- prepared WebP files / our own resized copies
    <img
      className={className}
      src={src(small)}
      srcSet={`${src(small)} ${small}w, ${src(large)} ${large}w`}
      sizes={sizes}
      alt={upload ? picture.alt : ""}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      data-card-picture={upload ? "upload" : file}
    />
  );
}
