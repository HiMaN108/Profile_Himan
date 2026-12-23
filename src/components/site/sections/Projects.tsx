"use client";

import { Archive, Code2, ExternalLink, FileText, PlayCircle, WifiOff, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { allProjects, projectsUsing, type ProjectEntry } from "@/lib/profile";

export const FILTER_EVENT = "filter-projects";

/** Called from the Skills section: filter projects by a skill and scroll here. */
export function filterProjectsBy(skill: string) {
  window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: skill }));
  document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
}

const statusStyle: Record<string, { bg: string; label: string }> = {
  SHIPPED: { bg: "var(--tint-3)", label: "Shipped!" },
  ACTIVE: { bg: "var(--tint-2)", label: "Live!" },
  PROTOTYPE: { bg: "var(--tint-4)", label: "Prototype" },
};

/** Soft panel colors so the grid reads like a comic page. */
const tints = ["var(--surface)", "var(--tint-4)", "var(--tint-1)", "var(--tint-2)", "var(--tint-3)"];

const quickFilters = ["Next.js", "Nest.js", "React", "Laravel", "Gemini", "Flutter", "LiveKit", "IoT", "Python"];

export default function Projects() {
  const [filter, setFilter] = useState<string | null>(null);
  const [open, setOpen] = useState<ProjectEntry | null>(null);

  useEffect(() => {
    const onFilter = (e: Event) => setFilter((e as CustomEvent<string>).detail);
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // keep the page still behind the dialog
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  const shown = useMemo(() => (filter ? projectsUsing(filter) : allProjects), [filter]);
  const chips = filter && !quickFilters.includes(filter) ? [filter, ...quickFilters] : quickFilters;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects">
        <Chip active={!filter} onClick={() => setFilter(null)}>
          All ({allProjects.length})
        </Chip>
        {chips.map((c) => (
          <Chip key={c} active={filter === c} onClick={() => setFilter(filter === c ? null : c)}>
            {c}
          </Chip>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="comic-card halftone-soft p-10 text-center">
          <p className="font-display text-4xl">Uh-oh! 😅</p>
          <p className="mt-2 font-medium">
            No shipped project uses <strong>{filter}</strong> yet — but I&apos;d happily build one with you.
          </p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {shown.map((p, i) => (
            <li key={p.id} className={p.featured ? "sm:col-span-2" : ""}>
              <button
                type="button"
                data-no-pow
                onClick={() => setOpen(p)}
                className={`comic-card comic-hover group relative flex h-full w-full flex-col p-5 text-left ${
                  p.featured ? "gap-5 lg:flex-row lg:items-center lg:gap-8" : ""
                }`}
                style={{ background: tints[i % tints.length] }}
              >
                {p.image && p.featured && (
                  <Image
                    src={p.image.src}
                    alt={p.image.alt}
                    width={1280}
                    height={800}
                    sizes="(min-width: 1024px) 540px, 90vw"
                    className="h-auto w-full rounded-lg border-[2.5px] border-[var(--ink)] lg:w-1/2"
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      {p.logo && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.logo} alt="" className="size-5 rounded object-contain" />
                      )}
                      {p.company}
                    </span>
                    {p.offline ? (
                      <span className="comic-chip rotate-3 !bg-[var(--surface)] !text-xs text-[var(--muted)]">
                        <WifiOff className="size-3" aria-hidden /> Offline
                      </span>
                    ) : (
                      <span className="comic-chip rotate-3 !text-xs" style={{ background: statusStyle[p.status].bg }}>
                        {statusStyle[p.status].label}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-3 text-3xl group-hover:text-[var(--valorant-red)]">
                    {p.title}
                  </h3>
                  <p className="mt-1 font-medium text-[var(--muted)]">{p.subtitle}</p>
                  <p className="mt-3 self-start bg-[var(--yellow)] text-[var(--on-yellow)] px-1.5 text-sm font-bold">{p.impact}</p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                    {p.techStack.slice(0, p.featured ? 6 : 4).map((t) => (
                      <span key={t} className="comic-chip !text-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="font-display mt-4 text-xl tracking-wider transition group-hover:translate-x-1">
                    Read the story →
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-no-pow
      className={`comic-btn comic-btn-sm !rounded-full ${active ? "comic-btn-yellow -rotate-2" : ""}`}
    >
      {children}
    </button>
  );
}

function ProjectDialog({ project: p, onClose }: { project: ProjectEntry; onClose: () => void }) {
  return (
    <div
      className="halftone fixed inset-0 z-[60] flex items-end justify-center bg-[#141414]/50 p-0 sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={p.title}
        onClick={(e) => e.stopPropagation()}
        className="comic-card max-h-[90dvh] w-full max-w-2xl animate-[pop-in_0.25s_ease-out] overflow-y-auto !rounded-b-none !bg-[var(--background)] p-6 sm:!rounded-[14px]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="panel-tag text-sm">
              {p.company} · {p.timeline}
            </span>
            <h3 className="comic-title mt-3 text-4xl">{p.title}</h3>
            <p className="mt-2 font-semibold text-[var(--muted)]">{p.role}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            autoFocus
            data-no-pow
            className="comic-btn comic-btn-sm !px-2"
          >
            <X className="size-4" />
          </button>
        </div>

        {p.image && (
          <Image
            src={p.image.src}
            alt={p.image.alt}
            width={1280}
            height={800}
            sizes="(min-width: 672px) 620px, 90vw"
            className="mt-5 h-auto w-full rounded-lg border-[2.5px] border-[var(--ink)]"
          />
        )}

        <p className="speech mt-5 leading-relaxed">{p.objective}</p>

        <dl className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
          {(
            [
              ["Problem", p.intelReport.problem],
              ["What I did", p.intelReport.execution],
              ["Result", p.intelReport.aftermath],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="rounded-lg border-2 border-[var(--ink)] bg-[var(--surface)] p-3">
              <dt className="font-display text-xl">{k}</dt>
              <dd className="mt-1 leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>

        {p.features.length > 0 && (
          <>
            <h4 className="font-display mt-8 text-2xl">Power-ups ⚡</h4>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f.name} className="rounded-lg border-2 border-[var(--ink)] bg-[var(--surface)] p-3 text-sm shadow-[2px_2px_0_var(--ink)]">
                  <p className="flex items-center gap-2 font-bold">
                    <f.icon className="size-4 text-[var(--valorant-red)]" aria-hidden />
                    {f.name}
                  </p>
                  <p className="mt-1 text-[var(--muted)]">{f.detail}</p>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-6 flex flex-wrap gap-1.5">
          {p.techStack.map((t) => (
            <span key={t} className="comic-chip !text-xs">
              {t}
            </span>
          ))}
        </div>

        {p.offline && (
          <p className="mt-6 flex items-start gap-2 rounded-lg border-2 border-dashed border-[var(--ink)] bg-[var(--surface)] p-3 text-sm">
            <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <strong>Site offline.</strong> {p.offline.note}
            </span>
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {p.videoUrl && (
            <a href={p.videoUrl} target="_blank" rel="noreferrer" className="comic-btn comic-btn-yellow comic-btn-sm">
              <PlayCircle className="size-4" aria-hidden /> Watch demo
            </a>
          )}
          {p.offline?.archiveUrl && (
            <a href={p.offline.archiveUrl} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
              <Archive className="size-4" aria-hidden /> Archived snapshot
            </a>
          )}
          {p.liveUrl && !p.offline && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="comic-btn comic-btn-yellow comic-btn-sm"
            >
              Visit live <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
          {p.repoUrl && (
            <a href={p.repoUrl} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
              <Code2 className="size-4" aria-hidden /> Source code
            </a>
          )}
          {p.dataLogs.map((d) => (
            <a
              key={d.url}
              href={d.url}
              target="_blank"
              rel="noreferrer"
              className="comic-btn comic-btn-sm"
            >
              <FileText className="size-4" aria-hidden />
              {d.name.replace(/[_.]/g, " ").replace(/ pdf$/i, "")}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
