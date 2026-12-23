import Link from "next/link";
import { PHOTOS } from "@/lib/artwork";

const kickerStyle = {
  fontSize: "0.88rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
};

export function PinnedPhoto({
  photo,
}: {
  photo: {
    src: string;
    alt: string;
    note: string;
    credit: string;
    creditUrl: string;
    custom?: boolean;
    target?: string;
    href?: string;
    title?: string;
    meta?: string;
  };
}) {
  const home = PHOTOS.home;
  if (photo.href) {
    return (
      <figure className="pinned">
        <p className="kicker" style={kickerStyle}>
          Back Catalog
        </p>
        <Link href={photo.href} style={{ display: "contents", color: "inherit", textDecoration: "none" }}>
          {photo.src ? (
            <img src={photo.src} alt={photo.alt || photo.title || ""} />
          ) : (
            <img src={home.src} alt={photo.alt || home.alt} />
          )}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.35rem", minWidth: 0 }}>
            <div>
              {photo.title ? (
                <p className="pinned-note" style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                  {photo.title}
                </p>
              ) : null}
              {photo.note ? (
                <p className="pinned-note" style={{ marginTop: 0, opacity: 0.85, fontSize: "0.96rem", lineHeight: 1.5 }}>
                  {photo.note}
                </p>
              ) : null}
            </div>
            <figcaption style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
              <span>{photo.meta || "From the back catalog"}</span>
              <span
                style={{
                  color: "var(--moss-deep)",
                  fontFamily: "var(--mono)",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  textDecoration: "underline",
                  textUnderlineOffset: "0.2em",
                  whiteSpace: "nowrap",
                }}
              >
                Read it →
              </span>
            </figcaption>
          </div>
        </Link>
      </figure>
    );
  }
  return (
    <figure className="pinned">
      <p className="kicker" style={kickerStyle}>
        Pinned
      </p>
      <img src={photo.src || home.src} alt={photo.alt || home.alt} />
      <p className="pinned-note" style={{ fontSize: "0.96rem", lineHeight: 1.5 }}>
        {photo.note}
      </p>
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
