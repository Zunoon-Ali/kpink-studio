"use client";

const CARDS = [
  {
    num: "01",
    title: "Made by hand",
    desc: "Every petal twisted, every stitch looped by hand in our Karachi studio.",
    bg: "bg-[var(--blush-pink)] text-[var(--maroon)]",
  },
  {
    num: "02",
    title: "Wrapped with care",
    desc: "Layered tissue, satin ribbon, and a handwritten note for someone special.",
    bg: "bg-[var(--cream)] text-[var(--maroon)] border border-[var(--gold)]/40",
  },
  {
    num: "03",
    title: "Ready to delight",
    desc: "Packed safely and delivered across Pakistan—ready to make them smile.",
    bg: "bg-[var(--maroon)] text-[var(--cream)]",
  },
];

export function ProcessStack() {
  return (
    <section className="bg-[var(--cream)] px-6 py-24">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">
            A Little Care in Every Part
          </p>
          <h2 className="mt-2 font-display text-4xl font-medium text-[var(--maroon)] sm:text-5xl">
            How every parcel <span className="italic text-[var(--rose-pink)]">comes to life.</span>
          </h2>
        </div>

        <div className="mt-14 space-y-6">
          {CARDS.map((card, idx) => (
            <div
              key={card.num}
              style={{ top: `${96 + idx * 24}px` }}
              className={`sticky rounded-[2rem] p-8 shadow-lg sm:p-12 ${card.bg}`}
            >
              <span className="font-display text-sm font-semibold tracking-widest text-[var(--gold)]">
                {card.num}
              </span>
              <h3 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
                {card.title}
              </h3>
              <p className="mt-3 max-w-xl text-base opacity-85">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
