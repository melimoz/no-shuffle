"use client";

import { useState } from "react";
import { AUTHOR } from "@/lib/author";
import { videoEmbed, videoThumb, type MusicVideo } from "@/lib/videos";

export function VideoBrowser({ videos, favorites }: { videos: MusicVideo[]; favorites: MusicVideo[] }) {
  const [activeId, setActiveId] = useState(videos[0]?.id ?? "");
  const [playing, setPlaying] = useState(false);
  const active = [...videos, ...favorites].find((video) => video.id === activeId) ?? videos[0];

  if (!active) return null;

  function choose(id: string) {
    setActiveId(id);
    setPlaying(true);
    document.getElementById("video-stage")?.scrollIntoView({ behavior: "instant", block: "start" });
  }

  return (
    <div className="video-browser">
      <div className="video-stage" id="video-stage">
        <div className="video-frame">
          {playing ? (
            <iframe
              key={active.id}
              src={videoEmbed(active.id)}
              title={`${active.artist} - ${active.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button type="button" className="video-poster" onClick={() => setPlaying(true)}>
              <img src={videoThumb(active.id)} alt="" />
              <span>Play</span>
            </button>
          )}
        </div>
        <p className="kicker">
          Now watching · {active.artist}
          {active.tag ? ` · ${active.tag}` : ""}
        </p>
        <h2>{active.title}</h2>
        <p>{active.note}</p>
        <p className="byline">{AUTHOR}</p>
      </div>
      <VideoShelf kicker="2026 list" title="This year’s pile" videos={videos} activeId={active.id} onChoose={choose} />
      <VideoShelf
        kicker="Favorites"
        title="From the Favorites"
        dek="Live rooms, two covers, and a couple I was playing when the blog was The Shizz. Same player up top."
        videos={favorites}
        activeId={active.id}
        onChoose={choose}
      />
    </div>
  );
}

function VideoShelf({
  kicker,
  title,
  dek,
  videos,
  activeId,
  onChoose,
}: {
  kicker: string;
  title: string;
  dek?: string;
  videos: MusicVideo[];
  activeId: string;
  onChoose: (id: string) => void;
}) {
  return (
    <section className="video-shelf">
      <div className="section-head">
        <div>
          <p className="kicker">{kicker}</p>
          <h2>{title}</h2>
        </div>
      </div>
      {dek ? <p className="lede">{dek}</p> : null}
      <ol className="video-grid">
        {videos.map((video, index) => {
          const selected = video.id === activeId;
          return (
            <li key={video.id}>
              <button
                type="button"
                className={selected ? "is-selected" : undefined}
                aria-pressed={selected}
                data-youtube-id={video.id}
                onClick={() => onChoose(video.id)}
              >
                <span className="video-thumb">
                  <img src={videoThumb(video.id)} alt="" />
                  <em>{String(index + 1).padStart(2, "0")}</em>
                </span>
                <span className="kicker">{video.artist}</span>
                {video.tag ? <span className="video-tag">{video.tag}</span> : null}
                <strong>{video.title}</strong>
                <span className="video-note">{video.note}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
