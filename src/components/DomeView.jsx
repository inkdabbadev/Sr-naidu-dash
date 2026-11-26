import React, { useMemo } from "react";
import Card from "./Card";

const COLS = 9;
const ROWS = 5;

export default function DomeView({ items = [], type }) {
  const tiles = useMemo(() => {
    if (!items.length) return [];
    return Array.from({ length: COLS * ROWS }, (_, index) => ({
      item: items[index % items.length],
      index,
      column: index % COLS,
      row: Math.floor(index / COLS),
    }));
  }, [items]);

  if (!type) return null;
  if (!items.length) {
    return <div className="scroll-empty">No enquiries found for {type.label}.</div>;
  }

  const renderWall = (copy) => (
    <div className="dome-view__wall" key={copy} aria-hidden={copy === 1}>
      {tiles.map(({ item, index, column, row }) => {
        const x = column - (COLS - 1) / 2;
        const y = row - (ROWS - 1) / 2;
        const edge = Math.abs(x) / ((COLS - 1) / 2);
        return (
          <div
            className="dome-view__tile"
            key={`${copy}-${item.id ?? type.key}-${index}`}
            style={{
              "--x-angle": `${x * 7.8}deg`,
              "--y-angle": `${-y * 4.5}deg`,
              "--edge-opacity": `${1 - edge * 0.38}`,
            }}
          >
            <Card item={item} type={type} />
          </div>
        );
      })}
    </div>
  );

  return (
    <section className="dome-view" aria-label={`${type.label} dome gallery`}>
      <div className="dome-view__viewport">
        <div className="dome-view__track">
          {renderWall(0)}
          {renderWall(1)}
        </div>
      </div>
      <div className="dome-view__shade dome-view__shade--top" />
      <div className="dome-view__shade dome-view__shade--bottom" />
      <div className="dome-view__shade dome-view__shade--edges" />
    </section>
  );
}
