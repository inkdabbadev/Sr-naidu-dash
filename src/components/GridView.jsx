import React from "react";
import Card from "./Card";

export default function GridView({ items = [], type }) {
  if (!type) return null;

  if (items.length === 0) {
    return <div className="scroll-empty">No enquiries found for {type.label}.</div>;
  }

  const base =
    items.length < 6
      ? Array.from({ length: Math.ceil(6 / items.length) }, () => items).flat()
      : items;
  const loop = [...base, ...base];

  return (
    <div className="masonry-view">
      <div className="masonry-view__track">
        {loop.map((item, idx) => (
          <div
            className="masonry-view__item"
            key={`${item.id ?? idx}-${idx}`}
            aria-hidden={idx >= base.length ? "true" : undefined}
          >
            <Card item={item} type={type} />
          </div>
        ))}
      </div>
    </div>
  );
}
