import React from "react";
import Card from "./Card";

export default function CircularView({ items = [], type }) {
  if (!type) return null;
  if (items.length === 0) {
    return <div className="scroll-empty">No enquiries found for {type.label}.</div>;
  }

  const base = items.length < 5 ? Array.from({ length: Math.ceil(5 / items.length) }, () => items).flat() : items;
  const loop = [...base, ...base];

  return (
    <div className="circular-view">
      <div className="circular-view__glow" aria-hidden="true" />
      <div className="circular-view__track">
        {loop.map((item, idx) => (
          <div className="circular-view__item" key={idx} aria-hidden={idx >= base.length ? "true" : undefined}>
            <Card item={item} type={type} />
          </div>
        ))}
      </div>
    </div>
  );
}
