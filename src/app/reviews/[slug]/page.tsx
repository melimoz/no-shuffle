import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { CommentThread } from "@/components/CommentThread";
import { FollowBox } from "@/components/FollowBox";
import { ShareBar } from "@/components/ShareBar";
import { Player, ServiceToggle } from "@/components/Player";
import { ProseBlocks } from "@/components/ProseBlocks";
import { Rating } from "@/components/Rating";
import { RichText } from "@/components/RichText";
import { ShuffleGridSidebarCard } from "@/components/ShuffleGridSidebarCard";
import { Sleeve } from "@/components/Sleeve";
import { VerdictKey } from "@/components/VerdictKey";
import { artistSlug } from "@/lib/artists";
import { AUTHOR } from "@/lib/author";
import { pieceMark, postCover, POSTS, readingMinutes, reviewFormat, visibleRating } from "@/lib/content";
import { previewPost, publishedNeighbors, publishedPost, publishedRelatedForPost, publishedSongOnDay } from "@/lib/published";
import { readerScale } from "@/lib/comment-types";
import { mediaLinks } from "@/lib/embeds";
import { formatStamp } from "@/lib/format";
import { PieceBadge } from "@/components/PieceBadge";
import { TagList } from "@/components/TagList";
import { readStudioCookie, sessionValid } from "@/lib/studio-auth";

import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return POSTS.filter((post) => post.status !== "draft").map((post) => ({ slug: post.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview =
    preview === "1" && (await sessionValid(readStudioCookie((await headers()).get("cookie"))));
  const post = isPreview ? await previewPost(slug) : await publishedPost(slug);
  if (!post) return { title: "That one isn’t here" };
  const cover = post.heroImage || postCover(post);
  const url = `${SITE_ORIGIN}/reviews/${post.slug}`;
  return {
    title: post.title,
    description: post.dek,
    robots: isPreview ? { index: false, follow: false } : undefined,
    alternates: { canonical: `/reviews/${post.slug}` },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.dek,
      publishedTime: post.date,
      authors: [AUTHOR],
      images: cover ? [{ url: cover, alt: [post.artist, post.work].filter(Boolean).join(" - ") || post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.dek,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview =
    preview === "1" && (await sessionValid(readStudioCookie((await headers()).get("cookie"))));
  const post = isPreview ? await previewPost(slug) : await publishedPost(slug);
  if (!post) notFound();
  const [{ newer, older }, { posts: related, alsoIn }, todaySong] = await Promise.all([
    publishedNeighbors(slug),
    publishedRelatedForPost(post, 3),
    publishedSongOnDay(),
  ]);
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = postCover(post);
  const rawCoverPosition = (post as typeof post & { coverPosition?: string }).coverPosition;
  const coverPosition = typeof rawCoverPosition === "string" && rawCoverPosition.trim() ? rawCoverPosition.trim() : "";
  const isValidBylinePart = (part?: string) => {
    const normalized = part?.trim().toLowerCase();
    return Boolean(
      normalized &&
        normalized !== AUTHOR.trim().toLowerCase() &&
        normalized !== SITE_NAME.trim().toLowerCase(),
    );
  };
  const showBylineArtist = isValidBylinePart(post.artist);
  const showBylineWork = isValidBylinePart(post.work);
  const slugForArtist = showBylineArtist && post.artist ? artistSlug(post.artist) : "";
  const artistHref = slugForArtist ? `/artists/${slugForArtist}` : null;
  const bylineLabel = [post.artist, post.work].filter(isValidBylinePart).join(" - ");
  const isLive = post.category === "live";
  const isNews = post.category === "news";
  const rating = visibleRating(post);
  const scaleCategory = post.category === "live" || post.category === "review" ? post.category : null;
  const showDateFormatted =
    post.live?.showDate && /^\d{4}-\d{2}-\d{2}$/.test(post.live.showDate) ? formatStamp(post.live.showDate) : "";
  const hasShowBill = Boolean(
    isLive &&
      post.live &&
      (post.live.venue || post.live.city || showDateFormatted || post.live.opener),
  );
  const hasNewsCard = Boolean(
    isNews &&
      post.news &&
      (post.news.keyDate || post.news.labelOrTour || post.news.actionUrl),
  );
  const artistPhoto = isLive && post.live?.image
    ? {
        src: post.live.image,
        alt: post.live.venue ? `${post.artist} live at ${post.live.venue}` : `${post.artist} live`,
        credit: post.live.imageCredit,
        license: post.live.imageLicense,
        licenseUrl: post.live.imageLicenseUrl,
        page: post.live.imagePage,
      }
    : isNews && post.news?.image
      ? {
          src: post.news.image,
          alt: post.artist ? `${post.artist}` : post.title,
          credit: post.news.imageCredit,
          license: post.news.imageLicense,
          licenseUrl: post.news.imageLicenseUrl,
          page: post.news.imagePage,
        }
      : null;
  const hasPhotoCredit = Boolean(artistPhoto && (artistPhoto.credit || artistPhoto.license || artistPhoto.page));
  const schemaImage = post.heroImage || cover || "/images/og-default.png";
  const absSchemaImage = schemaImage.startsWith("/") ? `${SITE_ORIGIN}${schemaImage}` : schemaImage;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": isNews ? "NewsArticle" : "BlogPosting",
    headline: post.title,
    description: post.dek,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: AUTHOR, url: `${SITE_ORIGIN}/about` },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      logo: { "@type": "ImageObject", url: `${SITE_ORIGIN}/icon.png` },
    },
    mainEntityOfPage: `${SITE_ORIGIN}/reviews/${post.slug}`,
    image: [absSchemaImage],
    keywords: post.tags.join(", ") || undefined,
  }).replace(/</g, "\\u003c");

  const isFeature = Boolean(post.featureLayout);
  const showSideCover = Boolean(artistPhoto || (cover && !(isFeature && post.heroImage)));
  const liftMediaToggle = Boolean(media && !isLive);

  return (
    <article className={isFeature ? "page is-feature" : "page"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      {isPreview ? (
        <p className="preview-banner">
          Draft preview. Only visible while signed into <Link href="/studio">Studio</Link>.
        </p>
      ) : null}
      <p className="piece-row">
        <PieceBadge mark={pieceMark(post)} />
        <span className="piece-when">
          <Link href={isNews ? "/news" : "/reviews"}>{isNews ? "All news" : "Reviews"}</Link> · {AUTHOR} ·{" "}
          {formatStamp(post.date)} · {readingMinutes(post)} min
        </span>
      </p>
      {post.heroImage ? (
        <figure className="hero-figure">
          <img src={post.heroImage} alt={post.heroCaption || post.title} />
          {post.heroCaption ? <figcaption className="prose-caption">{post.heroCaption}</figcaption> : null}
        </figure>
      ) : null}
      <div className="article-grid">
        <div>
          <h1 className="page-title">{post.title}</h1>
          <div className={showSideCover ? "article-top" : "article-top-plain"}>
            {artistPhoto ? (
              <figure className="live-figure">
                <img
                  className="live-photo"
                  src={artistPhoto.src}
                  alt={artistPhoto.alt}
                  style={coverPosition ? { objectPosition: coverPosition } : undefined}
                />
                {hasPhotoCredit ? (
                  <figcaption className="live-photo-credit">
                    {artistPhoto.credit ? (
                      <>
                        Photo:{" "}
                        {artistPhoto.page && !artistPhoto.license ? (
                          <a href={artistPhoto.page} target="_blank" rel="noopener noreferrer">
                            {artistPhoto.credit}
                          </a>
                        ) : (
                          artistPhoto.credit
                        )}
                      </>
                    ) : (
                      "Artist photo"
                    )}
                    {artistPhoto.license ? (
                      <>
                        {" · "}
                        {artistPhoto.licenseUrl ? (
                          <a href={artistPhoto.licenseUrl} target="_blank" rel="noopener noreferrer">
                            {artistPhoto.license}
                          </a>
                        ) : (
                          artistPhoto.license
                        )}
                      </>
                    ) : null}
                    {artistPhoto.page && (artistPhoto.license || !artistPhoto.credit) ? (
                      <>
                        {" · "}
                        <a href={artistPhoto.page} target="_blank" rel="noopener noreferrer">
                          Source
                        </a>
                      </>
                    ) : null}
                  </figcaption>
                ) : null}
              </figure>
            ) : showSideCover && cover ? (
              post.imageCredit ? (
                <figure className="live-figure">
                  <Sleeve src={cover} alt={bylineLabel || post.title} />
                  <figcaption className="live-photo-credit">
                    Photo:{" "}
                    {post.imagePage ? (
                      <a href={post.imagePage} target="_blank" rel="noopener noreferrer">
                        {post.imageCredit}
                      </a>
                    ) : (
                      post.imageCredit
                    )}
                  </figcaption>
                </figure>
              ) : (
                <Sleeve src={cover} alt={bylineLabel || post.title} />
              )
            ) : null}
            <div className="article-top-copy">
              <p className="lede">
                <RichText text={post.dek} />
              </p>
              {showBylineArtist || showBylineWork ? (
                <p className="byline">
                  {showBylineArtist ? (
                    artistHref ? (
                      <Link href={artistHref}>{post.artist}</Link>
                    ) : (
                      post.artist
                    )
                  ) : null}
                  {showBylineArtist && showBylineWork ? " - " : null}
                  {showBylineWork ? post.work : null}
                </p>
              ) : null}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem 1rem",
                  marginTop: "0.75rem",
                }}
              >
                <AuthorByline />
                {liftMediaToggle && media ? (
                  <ServiceToggle
                    title={media.title || post.title}
                    spotify={media.spotify}
                    apple={media.apple}
                    bandcamp={media.bandcamp}
                  />
                ) : null}
              </div>
            </div>
          </div>
          {hasShowBill && post.live ? (
            <section className="live-bill" aria-label="Show details">
              <div className="live-bill-head">
                <span className="live-bill-stamp">Show details</span>
                {post.artist ? (
                  <span className="live-bill-artist">
                    {artistHref ? <Link href={artistHref}>{post.artist}</Link> : post.artist}
                  </span>
                ) : null}
              </div>
              <dl className="live-bill-grid">
                {post.live.venue ? (
                  <div>
                    <dt>Venue</dt>
                    <dd>{post.live.venue}</dd>
                  </div>
                ) : null}
                {post.live.city ? (
                  <div>
                    <dt>City</dt>
                    <dd>{post.live.city}</dd>
                  </div>
                ) : null}
                {showDateFormatted ? (
                  <div>
                    <dt>Show date</dt>
                    <dd>
                      <time dateTime={post.live.showDate}>{showDateFormatted}</time>
                    </dd>
                  </div>
                ) : null}
                {post.live.opener ? (
                  <div>
                    <dt>Opener</dt>
                    <dd>{post.live.opener}</dd>
                  </div>
                ) : null}
              </dl>
            </section>
          ) : null}
          {hasNewsCard && post.news ? (
            <section className="news-card" aria-label="Announcement details">
              <div className="news-card-meta">
                <span className="news-card-kicker">Announcement</span>
                <dl className="news-card-facts">
                  {post.news.keyDate ? (
                    <div>
                      <dt>When</dt>
                      <dd>{post.news.keyDate}</dd>
                    </div>
                  ) : null}
                  {post.news.labelOrTour ? (
                    <div>
                      <dt>Details</dt>
                      <dd>{post.news.labelOrTour}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
              {post.news.actionUrl ? (
                <a
                  className="news-card-cta"
                  href={post.news.actionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {post.news.actionLabel || "More info"}
                </a>
              ) : null}
            </section>
          ) : null}
          {isNews && post.news?.youtubeId ? (
            <div className="news-video">
              <div className="bezel">
                <iframe
                  src={`https://www.youtube.com/embed/${post.news.youtubeId}`}
                  title={`${post.title} video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          ) : null}
          {media ? (
            isLive ? (
              <section className="live-setlist" aria-labelledby="live-setlist-heading">
                <h2 id="live-setlist-heading" className="setlist-heading">
                  {media.kind === "playlist" ? "Setlist" : "Listen"}
                </h2>
                <Player
                  title={media.title || (media.kind === "playlist" ? `${post.artist} setlist` : post.title)}
                  kind={media.kind}
                  spotify={media.spotify}
                  apple={media.apple}
                  bandcamp={media.bandcamp}
                  eager
                />
              </section>
            ) : (
              <Player
                title={media.title || post.title}
                kind={media.kind}
                spotify={media.spotify}
                apple={media.apple}
                bandcamp={media.bandcamp}
                eager
                hideToggle
              />
            )
          ) : null}
          <div className="prose">
            <ProseBlocks blocks={post.blocks} dropCap={Boolean(post.dropCap)} />
          </div>
          {scaleCategory && rating?.verdict ? (
            <VerdictKey
              kicker={isLive ? "LIVE SHOW SCALE" : "THE SCALE"}
              category={scaleCategory}
              activeVerdict={rating.verdict}
            />
          ) : null}
          {post.tags.length ? (
            <div style={{ marginTop: "1.5rem" }}>
              <p className="kicker">Tags</p>
              <TagList tags={post.tags} />
            </div>
          ) : null}
        </div>
        <aside className="scrap side-card">
          {rating ? <Rating detail rating={rating} /> : null}
          <div
            className={rating ? "side-section" : undefined}
            style={rating ? undefined : { marginTop: 0, paddingTop: 0, borderTop: "none" }}
          >
            <p className="kicker" style={rating ? undefined : { marginTop: 0 }}>Share</p>
            <ShareBar url={`${SITE_ORIGIN}/reviews/${post.slug}`} title={post.title} />
          </div>
          {related.length ? (
            <div className="side-section">
              <p className="kicker">Related reading</p>
              <ul className="side-related">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/reviews/${item.slug}`}>{item.title}</Link>
                    <span className="side-meta">
                      {pieceMark(item).label} · {formatStamp(item.date)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {alsoIn.length ? (
            <div className="side-section">
              <p className="kicker">Also in</p>
              <ul className="side-related">
                {alsoIn.map((link) => (
                  <li key={`${link.kind}:${link.href}:${link.title}`}>
                    <Link href={link.href}>{link.title}</Link>
                    <span className="side-meta">
                      {link.label} · {link.meta}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {todaySong ? (
            <div className="side-section">
              <p className="kicker">On rotation</p>
              <Link href="/song-of-the-day" className="side-rotation">
                <Sleeve kind="row" src={todaySong.cover} alt="" />
                <span className="side-rotation-copy">
                  <strong>{todaySong.title}</strong>
                  <span>{todaySong.artist}</span>
                </span>
              </Link>
            </div>
          ) : null}
          <div className="side-section">
            <ShuffleGridSidebarCard />
          </div>
        </aside>
      </div>
      <div style={{ marginTop: "2rem" }}>
        <FollowBox
          kicker="Stay in the loop"
          heading={isNews ? "Want the next dispatch?" : "Liked this?"}
          blurb={
            isNews
              ? "I'll email you when new music news, reviews, and lists go up. No schedule, no spam."
              : "I'll email you when the next review drops. No schedule, no spam."
          }
        />
      </div>
      <div className="more-row">
        {newer ? (
          <Link href={`/reviews/${newer.slug}`}>Newer · {newer.title}</Link>
        ) : (
          <Link href="/reviews">Back to the reviews</Link>
        )}
        {older ? <Link href={`/reviews/${older.slug}`}>Older · {older.title}</Link> : <span />}
      </div>
      <CommentThread
        target={`post:${post.slug}`}
        verdicts={post.category === "review" ? readerScale(reviewFormat(post) === "album" || reviewFormat(post) === "ep") : null}
      />
    </article>
  );
}
