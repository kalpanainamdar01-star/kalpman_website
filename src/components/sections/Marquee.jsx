import { marquee } from "@/data/collections";

/** Scrolling gold strip of collection names; pass `items` to use the live category names. */
export default function Marquee({ items }) {
  const words = items?.length ? items : marquee;
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="mq" aria-hidden="true">
      <div>
        {row.map((t, i) => (
          <span key={i}>{t} &nbsp;✦&nbsp; </span>
        ))}
      </div>
    </div>
  );
}
