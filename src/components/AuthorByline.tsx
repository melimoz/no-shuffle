import { AUTHOR } from "@/lib/author";

export function AuthorByline() {
  return (
    <p className="author-byline">
      <img src="/images/melissa-shain.jpg" alt={AUTHOR} width={40} height={40} />
      <span>By {AUTHOR}</span>
    </p>
  );
}
