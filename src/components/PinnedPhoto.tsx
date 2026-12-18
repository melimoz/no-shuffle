import { PHOTOS } from "@/lib/artwork";

export function PinnedPhoto({
  photo,
}: {
  photo: { src: string; alt: string; note: string; credit: string; creditUrl: string; custom?: boolean };
}) {
  const home = PHOTOS.home;
  return (
    <figure className="pinned">
      <p className="kicker">Pinned</p>
      <img src={photo.src || home.src} alt={photo.alt || home.alt} />
      <p className="pinned-note">{photo.note}</p>
      <figcaption>
        {photo.custom ? (
          photo.creditUrl ? (
            <a href={photo.creditUrl} target="_blank" rel="noopener noreferrer">
              {photo.credit}
            </a>
          ) : (
            photo.credit
          )
        ) : (
          <>
            {home.artist}. Photo: {home.photographer}.{" "}
            <a href={home.licenseUrl} target="_blank" rel="noopener noreferrer">
              {home.license}
            </a>
            {" · "}
            <a href={home.page} target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
