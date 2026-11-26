import React, { useState } from "react";
import Card from "./Card";
import Row from "./Row";

export default function Scroll({ items = [], type }) {
  const [playing] = useState(true);

  if (!type) return null;

  return (
    <div className="scroll-container">
      {items.length === 0 ? (
        <div className="scroll-empty">
          No enquiries found for {type.label}.
        </div>
      ) : (
        <Row speed={8} playing={playing}>
          {items.map((item, idx) => (
            <Card key={item.id ?? `${type.key}-${idx}`} item={item} type={type} />
          ))}
        </Row>
      )}
    </div>
  );
}
