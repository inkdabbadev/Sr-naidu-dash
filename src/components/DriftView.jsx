import React from "react";
import Card from "./Card";

export default function DriftView({ items = [], type }) {
  if (!type) return null;
  if (items.length === 0) {
    return <div className="scroll-empty">No enquiries found for {type.label}.</div>;
  }

  // Build repeated rows for a drifting wall effect.
  const base = items.length < 6 ? Array.from({ length: Math.ceil(6 / items.length) }, () => items).flat() : items;
  const rowA = [...base, ...base];
  const rowB = [...base.slice(2), ...base.slice(0, 2), ...base.slice(2), ...base.slice(0, 2)];

  return (
    <div className="drift-view">
      <div className="drift-row">
        <div className="drift-row__track drift-row__track--left">
          {rowA.map((item, idx) => (
            <div className="drift-row__item" key={`a-${idx}`}>
              <Card item={item} type={type} />
            </div>
          ))}
        </div>
      </div>
      <div className="drift-row">
        <div className="drift-row__track drift-row__track--right">
          {rowB.map((item, idx) => (
            <div className="drift-row__item" key={`b-${idx}`}>
              <Card item={item} type={type} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
