"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="scrap error-panel">
      <p className="kicker">Oops</p>
      <h1>Something slipped</h1>
      <p>This page didn’t load. The rest of the site is still here.</p>
      <button type="button" className="solid" onClick={() => reset()}>
        Run it again
      </button>
    </section>
  );
}
