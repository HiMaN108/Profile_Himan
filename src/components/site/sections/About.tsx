import { storyBeats } from "@/lib/portfolio";

export default function About() {
  return (
    <ol className="grid gap-6 sm:grid-cols-2">
      {storyBeats.map((beat, i) => (
        <li
          key={beat.title}
          className={`comic-card comic-hover relative p-6 pt-8 ${i % 2 ? "sm:mt-8 rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}
        >
          <span className="font-display absolute -left-3 -top-4 grid size-11 place-items-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--yellow)] text-[var(--on-yellow)] text-2xl shadow-[2px_2px_0_var(--ink)]">
            {i + 1}
          </span>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--valorant-red)]">
            {beat.kicker.replace(/^Phase \d+:\s*/, "")}
          </p>
          <h3 className="font-display mt-1 text-3xl">{beat.title}</h3>
          <p className="mt-3 leading-relaxed">{beat.body}</p>
        </li>
      ))}
    </ol>
  );
}
