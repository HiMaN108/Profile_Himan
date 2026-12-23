import { Code2, FileBadge, PlayCircle } from "lucide-react";
import Image from "next/image";
import { finalist } from "@/lib/profile";

/** The headline achievement: certificate and finalist kit as two taped-in photos. */
export default function FinalistSpotlight() {
  return (
    <article className="comic-card relative mb-14 grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.15fr]">
      <span className="burst pointer-events-none absolute -right-2 -top-9 z-10 size-24 rotate-12 text-xl sm:-right-6 sm:size-28 sm:text-2xl">
        TOP
        <br />
        500!
      </span>

      <div>
        <span className="comic-chip !bg-[var(--tint-3)] !text-xs">{finalist.date}</span>
        <h3 className="comic-title mt-4 text-4xl sm:text-5xl">{finalist.title}</h3>
        <p className="mt-4 text-lg font-bold">{finalist.event}</p>
        <p className="mt-2 leading-relaxed">{finalist.body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={finalist.certificatePdf} target="_blank" rel="noreferrer" className="comic-btn comic-btn-yellow comic-btn-sm">
            <FileBadge className="size-4" aria-hidden /> View certificate
          </a>
          <a href={finalist.demo} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
            <PlayCircle className="size-4" aria-hidden /> Watch the demo
          </a>
          <a href={finalist.repo} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm">
            <Code2 className="size-4" aria-hidden /> Code
          </a>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:block">
        <a
          href={finalist.certificatePdf}
          target="_blank"
          rel="noreferrer"
          aria-label="Open the certificate (PDF)"
          className="comic-card comic-hover block -rotate-1 overflow-hidden lg:w-[88%]"
        >
          <Image
            src="/images/achievements/india-runs-on-voice-certificate.webp"
            alt="Certificate of Recognition: Himanshu Maurya, Top 500 Finalists at the India Runs on Voice Grand Finale, 13 December 2026"
            width={1287}
            height={910}
            sizes="(min-width: 1024px) 480px, (min-width: 640px) 45vw, 90vw"
            className="h-auto w-full"
          />
        </a>
        <div className="comic-card halftone rotate-2 overflow-hidden !bg-[var(--yellow)] p-2 lg:relative lg:-mt-16 lg:ml-auto lg:w-[68%]">
          <Image
            src="/images/achievements/india-runs-on-voice-goodies.webp"
            alt="Finalist goodies from Scaler and Wispr Flow: green Finalist badge, cap, bottle, notebook and stickers"
            width={1448}
            height={1086}
            sizes="(min-width: 1024px) 370px, (min-width: 640px) 45vw, 90vw"
            className="h-auto w-full"
          />
        </div>
      </div>

      <div className="border-t-[2.5px] border-dashed border-[var(--ink)] pt-6 lg:col-span-2">
        <h4 className="font-display text-2xl">Road to the final</h4>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {finalist.rounds.map((r, i) => {
            const last = i === finalist.rounds.length - 1;
            return (
              <li
                key={r.name}
                className={`rounded-lg border-[2.5px] border-[var(--ink)] p-4 shadow-[3px_3px_0_var(--ink)] ${
                  last ? "bg-[var(--yellow)] text-[var(--on-yellow)]" : "bg-[var(--surface)]"
                }`}
              >
                <p className="text-sm font-bold">{r.name}</p>
                <p className="font-display mt-1 text-4xl">{r.count}</p>
                <p className="text-sm font-medium">{r.note}</p>
                <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[var(--ink)] bg-[var(--surface-strong)]">
                  <div className="h-full bg-[var(--valorant-red)]" style={{ width: `${r.width}%` }} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </article>
  );
}
