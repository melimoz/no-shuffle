"use client";

import { useState } from "react";
import { AUTHOR } from "@/lib/author";
import { videoEmbed, videoThumb, type ShelfVideo } from "@/lib/videos";
import { RichText } from "./RichText";

export function VideoBrowser({
  videos,
  favorites,
  yearKicker,
  yearTitle,
  favKicker,
  favTitle,
  favIntro,
}: {
  videos: ShelfVideo[];
  favorites: ShelfVideo[];
  yearKicker: string;
  yearTitle: string;
  favKicker: string;
  favTitle: string;
  favIntro: string;
}) {
  const pool = [...videos, ...favorites];
  const [activeId, setActiveId] = useState(pool[0]?.id ?? "");
  const [playing, setPlaying] = useState(false);
  const active = pool.find((video) => video.id === activeId) ?? pool[0];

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
              src={videoEmbed(active)}
              title={`${active.artist} - ${active.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button type="button" className="video-poster" onClick={() => setPlaying(true)}>
              {videoThumb(active) ? <img src={videoThumb(active)} alt="" /> : <span className="video-fallback">Play</span>}
              <span>Play</span>
            </button>
          )}
        </div>
        <p className="kicker">
          Now watching · {active.artist}
          {active.tag ? ` · ${active.tag}` : ""}
        </p>
        <h2>{active.title}</h2>
        <p>
          <RichText text={active.note} />
        </p>
        <p className="byline">{AUTHOR}</p>
      </div>
      <VideoShelf kicker={yearKicker} title={yearTitle} videos={videos} activeId={active.id} onChoose={choose} />
      <VideoShelf
        kicker={favKicker}
        title={favTitle}
        dek={favIntro}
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
  videos: ShelfVideo[];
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
      {dek ? (
        <p className="lede">
          <RichText text={dek} />
        </p>
      ) : null}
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
                  {videoThumb(video) ? <img src={videoThumb(video)} alt="" /> : <span className="video-fallback">Video</span>}
                  <em>{String(index + 1).padStart(2, "0")}</em>
                </span>
                <span className="kicker">
                  {video.artist}
                  {video.tag ? <span className="video-tag"> · {video.tag}</span> : null}
                </span>
                <strong>{video.title}</strong>
                <span className="video-note">
                  <RichText text={video.note} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
