import React from "react";

export default function Row({ children, speed = 20, playing = true }) {
  const items = React.Children.toArray(children);
  if (items.length === 0) return null;

  // Few items: show statically to avoid obvious duplicates.
  if (items.length < 3) {
    return (
      <div className="marquee marquee--static">
        <div className="marquee__track marquee__track--static">
          {items.map((child, idx) => (
            <div className="marquee__item" key={idx}>
              {child}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Repeat until the half-track is wide enough, then duplicate once for a seamless loop.
  let base = items;
  while (base.length < 6) base = [...base, ...items];
  const loopItems = [...base, ...base];
  const duration = Math.max(16, base.length * speed);

  return (
    <div className="marquee" aria-hidden="false">
      <div
        className="marquee__track"
        style={{
          "--marquee-duration": `${duration}s`,
          animationPlayState: playing ? "running" : "paused",
        }}
      >
        {loopItems.map((child, idx) => (
          <div
            className="marquee__item"
            key={idx}
            aria-hidden={idx >= base.length ? "true" : undefined}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
