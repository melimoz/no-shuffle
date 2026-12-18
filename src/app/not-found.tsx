import Link from "next/link";

export default function NotFound() {
  return (
    <section className="scrap error-panel">
      <p className="sticker">Out of print</p>
      <h1>Not in this issue</h1>
      <p>That page isn’t on the stack. The songs are still here.</p>
      <p>
        <Link className="solid" href="/">
          Back to the masthead
        </Link>
      </p>
    </section>
  );
}
