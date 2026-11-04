import { Code2, ExternalLink, MessageCircle, PlayCircle } from "lucide-react";
import { armoryItems } from "@/lib/armory";

const typeLabel = { Freelance: "Client work", Assignment: "Assignment", Business: "Venture" } as const;
const statusLabel: Record<string, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  MISSION_PLANNING: "In planning",
};

export default function Freelance() {
  return (
    <div>
      <ul className="grid gap-6 md:grid-cols-3">
        {armoryItems.map((item, i) => (
          <li
            key={item.id}
            className={`comic-card comic-hover flex flex-col p-5 ${["-rotate-1", "rotate-[0.5deg]", "rotate-1"][i % 3]}`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="comic-chip !text-xs" style={{ background: ["var(--tint-1)", "var(--tint-2)", "var(--tint-3)"][i % 3] }}>
                {typeLabel[item.type]}
              </span>
              <span className="font-semibold text-[var(--muted)]">
                {statusLabel[item.status] ?? item.status}
                {item.timeline ? ` · ${item.timeline}` : ""}
              </span>
            </div>
            <h3 className="font-display mt-3 flex items-center gap-2 text-3xl">
              {item.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.logo} alt="" className="size-6 rounded object-contain" />
              )}
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed">{item.brief}</p>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {item.tech.map((t) => (
                <span key={t} className="comic-chip !text-xs">
                  {t}
                </span>
              ))}
            </div>
            {(item.link || item.repo || item.videoUrl) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {item.link && (
                  <a href={item.link} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
                    View it live <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                )}
                {item.videoUrl && (
                  <a href={item.videoUrl} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
                    <PlayCircle className="size-3.5" aria-hidden /> Demo
                  </a>
                )}
                {item.repo && (
                  <a href={item.repo} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
                    <Code2 className="size-3.5" aria-hidden /> Code
                  </a>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="comic-card halftone-soft relative mt-12 flex flex-col items-start justify-between gap-4 !bg-[var(--yellow)] text-[var(--on-yellow)] p-6 sm:flex-row sm:items-center">
        <span className="burst absolute -right-3 -top-8 size-20 rotate-12 text-base" style={{ ["--burst-bg" as string]: "#ff8fab" }}>
          HIRE
          <br />
          ME!
        </span>
        <div>
          <p className="font-display text-3xl">Need a website, API, or app built?</p>
          <p className="font-medium">
            I take on freelance work — landing pages, dashboards, Laravel/Node backends and payment integrations.
          </p>
        </div>
        <a
          href="https://wa.me/918081534758?text=Hi%20Himanshu%2C%20I%20have%20a%20freelance%20project%20for%20you%3A%20"
          target="_blank"
          rel="noreferrer"
          className="comic-btn comic-btn-green shrink-0"
        >
          <MessageCircle className="size-5" aria-hidden />
          Hire me on WhatsApp
        </a>
      </div>
    </div>
  );
}
