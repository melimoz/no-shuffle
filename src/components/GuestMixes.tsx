import { RichText } from "@/components/RichText";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import type { GuestMix } from "@/lib/submission-types";

export function GuestMixes({ mixes, heading, invite }: { mixes: GuestMix[]; heading: string; invite: string }) {
  return (
    <section className="guest-mixes" aria-labelledby="guest-mixes-title">
      <div className="section-head">
        <h2 id="guest-mixes-title">{heading}</h2>
      </div>
      {mixes.length ? (
        <div className="guest-list">
          {mixes.map((mix) => (
            <article key={mix.id} className="guest-card scrap">
              <div>
                <h3>{mix.title}</h3>
                <p className="curator">Curated by {mix.name}</p>
                <p className="pitch">{mix.pitch}</p>
              </div>
              <SpotifyEmbed title={`${mix.title} on Spotify`} src={mix.embedUrl} height={352} />
            </article>
          ))}
        </div>
      ) : (
        <div className="guest-invite scrap">
          <p>
            <RichText text={invite} />
          </p>
        </div>
      )}
    </section>
  );
}
