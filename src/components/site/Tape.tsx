const WORDS = [
  "Open to work",
  "Top 500 finalist",
  "Any stack",
  "Real-time systems",
  "Shipped to production",
  "Voice AI builder",
  "Freelance welcome",
  "Chess nerd",
  "Ships fast",
];

/** Scrolling yellow tape strip between panels. Pauses on hover. */
export default function Tape({ tilt = -1.2 }: { tilt?: number }) {
  const row = WORDS.map((w) => (
    <span key={w} className="font-display flex items-center gap-6 px-3 text-2xl">
      {w} <span aria-hidden>★</span>
    </span>
  ));
  return (
    <div aria-hidden className="tape relative z-10 -mx-2 my-2 py-2" style={{ transform: `rotate(${tilt}deg)` }}>
      <div className="tape-track">
        {row}
        {row}
      </div>
    </div>
  );
}
