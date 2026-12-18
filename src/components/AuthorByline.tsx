import { AUTHOR } from "@/lib/author";
import { publishedSiteSettings } from "@/lib/published";

export async function AuthorByline() {
  const settings = await publishedSiteSettings();
  return (
    <p className="author-byline">
      <img src={settings.authorAvatar} alt={AUTHOR} width={40} height={40} />
      <span>By {AUTHOR}</span>
    </p>
  );
}
