import { RichText } from "./RichText";

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  const parts = lede
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <>
      <p className="kicker">{kicker}</p>
      <h1 className="page-title">{title}</h1>
      {parts.map((part, index) => (
        <p className="lede" key={`${index}-${part.slice(0, 24)}`}>
          <RichText text={part} />
        </p>
      ))}
    </>
  );
}
