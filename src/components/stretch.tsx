/** Splits a word into letters whose width axis can be animated. Screen readers get the whole word. */
export function Stretch({ text }: { text: string }) {
  return (
    <>
      <span className="sr">{text}</span>
      <span className="stretch" aria-hidden="true">
        {[...text].map((c, i) => (
          <b key={i}>{c === " " ? "\u00a0" : c}</b>
        ))}
      </span>
    </>
  );
}
