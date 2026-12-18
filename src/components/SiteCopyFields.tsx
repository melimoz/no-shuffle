"use client";

import { useId, useRef, type ReactNode } from "react";

function CopyField({
  label,
  value,
  onChange,
  area = false,
  links = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  area?: boolean;
  links?: boolean;
}) {
  const id = useId();
  const areaRef = useRef<HTMLTextAreaElement>(null);

  function addLink() {
    const node = areaRef.current;
    const start = node?.selectionStart ?? value.length;
    const end = node?.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const labelText = selected || "link text";
    const next = `${value.slice(0, start)}[${labelText}](https://...)${value.slice(end)}`;
    onChange(next);
    const urlFrom = start + labelText.length + 3;
    const labelFrom = start + 1;
    requestAnimationFrame(() => {
      const box = areaRef.current;
      if (!box) return;
      box.focus();
      box.setSelectionRange(selected ? urlFrom : labelFrom, selected ? urlFrom + "https://...".length : labelFrom + labelText.length);
    });
  }

  return (
    <div className="studio-field">
      <label htmlFor={id}>{label}</label>
      {links ? (
        <div className="link-tools">
          <button type="button" className="link-add" onClick={addLink}>
            Add Link
          </button>
          <p className="hint">Links: [label](https://url)</p>
        </div>
      ) : null}
      {area ? (
        <textarea ref={areaRef} id={id} rows={links ? 5 : 4} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}

function Fold({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="studio-fold" open={open}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}

export function SiteCopyFields({
  body,
  update,
}: {
  body: Record<string, unknown>;
  update: (field: string, value: string) => void;
}) {
  const text = (field: string) => String(body[field] ?? "");
  const shown = body.ledgerVisible !== false && body.ledgerVisible !== "false" && body.ledgerVisible !== "hide";
  return (
    <div className="studio-copy">
      <p className="hint">
        Page copy is the green label, the big title, and the intro under it. Clear a line and save to bring the original wording back. A helper line that starts blank stays off the page until you write one.
      </p>
      <Fold title="Page copy" open>
        <Fold title="Reviews">
          <CopyField label="Kicker" value={text("reviewsKicker")} onChange={(value) => update("reviewsKicker", value)} />
          <CopyField label="Heading" value={text("reviewsTitle")} onChange={(value) => update("reviewsTitle", value)} />
          <CopyField label="Intro" value={text("reviewsIntro")} onChange={(value) => update("reviewsIntro", value)} area links />
          <CopyField label="The scale label" value={text("scaleKicker")} onChange={(value) => update("scaleKicker", value)} />
          <CopyField label="The scale note" value={text("scaleNote")} onChange={(value) => update("scaleNote", value)} area links />
        </Fold>
        <Fold title="Best Of">
          <CopyField label="Kicker" value={text("listiclesKicker")} onChange={(value) => update("listiclesKicker", value)} />
          <CopyField label="Heading" value={text("listiclesTitle")} onChange={(value) => update("listiclesTitle", value)} />
          <CopyField label="Intro" value={text("listiclesIntro")} onChange={(value) => update("listiclesIntro", value)} area links />
        </Fold>
        <Fold title="Song of the Day">
          <CopyField label="Kicker" value={text("rotationKicker")} onChange={(value) => update("rotationKicker", value)} />
          <CopyField label="Heading" value={text("rotationTitle")} onChange={(value) => update("rotationTitle", value)} />
          <CopyField label="Intro" value={text("rotationIntro")} onChange={(value) => update("rotationIntro", value)} area links />
        </Fold>
        <Fold title="Playlists">
          <CopyField label="Kicker" value={text("playlistsKicker")} onChange={(value) => update("playlistsKicker", value)} />
          <CopyField label="Heading" value={text("playlistsTitle")} onChange={(value) => update("playlistsTitle", value)} />
          <CopyField label="Intro" value={text("playlistsIntro")} onChange={(value) => update("playlistsIntro", value)} area links />
          <CopyField label="Your link heading" value={text("playlistsLinkHeading")} onChange={(value) => update("playlistsLinkHeading", value)} />
          <CopyField label="Paste box label" value={text("playlistsPasteKicker")} onChange={(value) => update("playlistsPasteKicker", value)} />
          <CopyField label="Paste box heading" value={text("playlistsPasteHeading")} onChange={(value) => update("playlistsPasteHeading", value)} />
          <CopyField label="Paste box copy" value={text("playlistsPasteCopy")} onChange={(value) => update("playlistsPasteCopy", value)} area links />
          <CopyField label="Guest mixes heading" value={text("guestMixesHeading")} onChange={(value) => update("guestMixesHeading", value)} />
          <CopyField label="Guest mixes invite" value={text("guestMixesInvite")} onChange={(value) => update("guestMixesInvite", value)} area links />
        </Fold>
        <Fold title="Submit">
          <CopyField label="Kicker" value={text("submitKicker")} onChange={(value) => update("submitKicker", value)} />
          <CopyField label="Heading" value={text("submitTitle")} onChange={(value) => update("submitTitle", value)} />
          <CopyField label="Intro" value={text("submitIntro")} onChange={(value) => update("submitIntro", value)} area links />
          <CopyField label="Nominate a Song heading" value={text("nominateHeading")} onChange={(value) => update("nominateHeading", value)} />
          <CopyField label="Nominate a Song blurb" value={text("nominateBlurb")} onChange={(value) => update("nominateBlurb", value)} area links />
          <CopyField label="Submit a Full Mix heading" value={text("mixHeading")} onChange={(value) => update("mixHeading", value)} />
          <CopyField label="Submit a Full Mix blurb" value={text("mixBlurb")} onChange={(value) => update("mixBlurb", value)} area links />
          <CopyField label="Nomination board heading" value={text("nominationBoard")} onChange={(value) => update("nominationBoard", value)} />
        </Fold>
        <Fold title="Videos">
          <CopyField label="Kicker" value={text("videosKicker")} onChange={(value) => update("videosKicker", value)} />
          <CopyField label="Heading" value={text("videosTitle")} onChange={(value) => update("videosTitle", value)} />
          <CopyField label="Intro" value={text("videosIntro")} onChange={(value) => update("videosIntro", value)} area links />
          <CopyField label="Playlist link" value={text("videosPlaylistLabel")} onChange={(value) => update("videosPlaylistLabel", value)} />
          <CopyField label="This year shelf label" value={text("videosYearKicker")} onChange={(value) => update("videosYearKicker", value)} />
          <CopyField label="This year shelf heading" value={text("videosYearTitle")} onChange={(value) => update("videosYearTitle", value)} />
          <CopyField label="Favorites shelf label" value={text("videosFavKicker")} onChange={(value) => update("videosFavKicker", value)} />
          <CopyField label="Favorites shelf heading" value={text("videosFavTitle")} onChange={(value) => update("videosFavTitle", value)} />
          <CopyField label="Favorites shelf intro" value={text("videosFavIntro")} onChange={(value) => update("videosFavIntro", value)} area links />
        </Fold>
        <Fold title="Archive">
          <CopyField label="Kicker" value={text("archiveKicker")} onChange={(value) => update("archiveKicker", value)} />
          <CopyField label="Heading" value={text("archiveTitle")} onChange={(value) => update("archiveTitle", value)} />
          <CopyField label="Intro" value={text("archiveIntro")} onChange={(value) => update("archiveIntro", value)} area links />
        </Fold>
        <Fold title="Homepage">
          <CopyField label="Lead subhead" value={text("leadSubhead")} onChange={(value) => update("leadSubhead", value)} />
          <CopyField label="Now watching label" value={text("nowWatchingKicker")} onChange={(value) => update("nowWatchingKicker", value)} />
          <CopyField label="Now watching blurb" value={text("nowWatchingBlurb")} onChange={(value) => update("nowWatchingBlurb", value)} area links />
          <CopyField label="Now watching link" value={text("nowWatchingCta")} onChange={(value) => update("nowWatchingCta", value)} />
          <CopyField label="On Rotation heading" value={text("homeSotdHeading")} onChange={(value) => update("homeSotdHeading", value)} />
          <CopyField label="On Rotation link" value={text("homeSotdLink")} onChange={(value) => update("homeSotdLink", value)} />
          <CopyField label="Recent songs heading" value={text("homeRecentHeading")} onChange={(value) => update("homeRecentHeading", value)} />
          <CopyField label="Recent songs link" value={text("homeRecentLink")} onChange={(value) => update("homeRecentLink", value)} />
          <CopyField label="Lately heading" value={text("latelyHeading")} onChange={(value) => update("latelyHeading", value)} />
          <CopyField label="Lately link" value={text("latelyLink")} onChange={(value) => update("latelyLink", value)} />
          <CopyField label="House favorites label" value={text("houseFavorites")} onChange={(value) => update("houseFavorites", value)} />
          <CopyField label="House favorites copy" value={text("houseFavoritesCopy")} onChange={(value) => update("houseFavoritesCopy", value)} area links />
          <CopyField label="House favorites link" value={text("houseLink")} onChange={(value) => update("houseLink", value)} />
          <CopyField label="Playlist box label" value={text("playlistTeaseKicker")} onChange={(value) => update("playlistTeaseKicker", value)} />
          <CopyField label="Playlist box heading" value={text("playlistTeaseHeading")} onChange={(value) => update("playlistTeaseHeading", value)} />
          <CopyField label="Playlist box copy" value={text("playlistTeaseCopy")} onChange={(value) => update("playlistTeaseCopy", value)} area links />
          <CopyField label="Playlist box link" value={text("playlistTeaseLink")} onChange={(value) => update("playlistTeaseLink", value)} />
          <CopyField label="Playlist box nominate line" value={text("playlistTeaseNominate")} onChange={(value) => update("playlistTeaseNominate", value)} area links />
        </Fold>
        <Fold title="About header">
          <p className="hint">The bio itself stays in About, so a save here does not touch it.</p>
          <CopyField label="Kicker" value={text("aboutKicker")} onChange={(value) => update("aboutKicker", value)} />
          <CopyField label="Heading" value={text("aboutTitle")} onChange={(value) => update("aboutTitle", value)} />
          <CopyField label="Sticker sheet label" value={text("stickerKicker")} onChange={(value) => update("stickerKicker", value)} />
        </Fold>
      </Fold>
      <Fold title="About page">
        <p className="hint">The sections under the bio. The bio itself stays in About.</p>
        <CopyField label="Right now heading" value={text("nowHeading")} onChange={(value) => update("nowHeading", value)} />
        <CopyField label="Right now intro" value={text("nowIntro")} onChange={(value) => update("nowIntro", value)} area links />
        <CopyField label="Right now link" value={text("nowLink")} onChange={(value) => update("nowLink", value)} />
        <CopyField label="Also up label" value={text("nowAlsoLabel")} onChange={(value) => update("nowAlsoLabel", value)} />
        <CopyField label="Also up in those lists" value={text("nowAlso")} onChange={(value) => update("nowAlso", value)} area />
        <label className="studio-check">
          <input
            type="checkbox"
            checked={shown}
            onChange={(event) => update("ledgerVisible", event.target.checked ? "true" : "false")}
          />
          Show the old ledger
        </label>
        <CopyField label="Old ledger heading" value={text("ledgerHeading")} onChange={(value) => update("ledgerHeading", value)} />
        <CopyField label="Old ledger kicker" value={text("ledgerKicker")} onChange={(value) => update("ledgerKicker", value)} />
        <CopyField label="Old ledger intro" value={text("ledgerIntro")} onChange={(value) => update("ledgerIntro", value)} area links />
        <CopyField label="Scrobbles" value={text("ledgerScrobbles")} onChange={(value) => update("ledgerScrobbles", value)} />
        <CopyField label="Artists" value={text("ledgerArtists")} onChange={(value) => update("ledgerArtists", value)} />
        <CopyField label="Since" value={text("ledgerSince")} onChange={(value) => update("ledgerSince", value)} />
        <CopyField label="Top 20" value={text("ledgerChart")} onChange={(value) => update("ledgerChart", value)} area />
        <p className="hint">One artist per line: Name | 6,032</p>
        <CopyField label="Also in the top 100 label" value={text("ledgerAlsoLabel")} onChange={(value) => update("ledgerAlsoLabel", value)} />
        <CopyField label="Also in the top 100" value={text("ledgerAlso")} onChange={(value) => update("ledgerAlso", value)} area />
      </Fold>
    </div>
  );
}
