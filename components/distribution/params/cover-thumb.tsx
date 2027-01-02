/** A cover's thumbnail as the proto draws it: its title on a dark square
 * (a Conception cover: its file lives in the Production). */
export function CoverThumb({ title, src }: { title: string; src?: string }) {
  // The title's cover in the Catalogue: its image.
  if (src)
    return (
      // A signed URL of the private bucket: no next/image.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className="size-11 shrink-0 rounded-md object-cover"
      />
    );
  const word = title
    .replace(/^pochette\s*/i, "")
    .replace(/[«»"]/g, "")
    .trim();
  return (
    <span
      aria-hidden
      className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-md bg-[var(--surface-inverse)] px-1 text-center text-[length:var(--type-micro)] leading-[var(--type-micro-lh)] font-semibold tracking-wide text-[color:var(--control-primary-fg)] uppercase"
    >
      {word.slice(0, 10)}
    </span>
  );
}
