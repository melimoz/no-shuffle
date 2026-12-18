"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="scrap error-panel">
      <p className="sticker">Jam</p>
      <h1>The xerox jammed</h1>
      <p>This page didn’t print. The rest of the zine is still on the table.</p>
      <button type="button" className="solid" onClick={() => reset()}>
        Run it again
      </button>
    </section>
  );
}
