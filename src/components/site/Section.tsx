import { copy } from "@/lib/copy";
import { sections, type SectionId } from "@/lib/sections";

/** A comic "panel": numbered tag, big title, and the description as a speech bubble. */
export default function Section({
  id,
  children,
}: {
  id: Exclude<SectionId, "home">;
  children: React.ReactNode;
}) {
  const { title, description } = copy.sections[id];
  const n = sections.findIndex((s) => s.id === id);
  return (
    <section id={id} className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <header className="mb-12">
        <span className="panel-tag text-sm">Panel {String(n).padStart(2, "0")}</span>
        <h2 className="comic-title mt-3 text-5xl sm:text-6xl">{title}</h2>
        {description && (
          <p className="speech mt-5 max-w-2xl text-[0.95rem] font-medium leading-relaxed sm:text-base">{description}</p>
        )}
      </header>
      {children}
    </section>
  );
}
