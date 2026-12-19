export function SpotifyEmbed({
  title,
  src,
  height = 380,
  eager = false,
}: {
  title: string;
  src: string;
  height?: number;
  eager?: boolean;
}) {
  return (
    <div className="bezel">
      <span className="bezel-loading" aria-hidden="true">
        Loading Spotify player...
      </span>
      <iframe
        src={src}
        title={title}
        height={height}
        loading={eager ? "eager" : "lazy"}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
