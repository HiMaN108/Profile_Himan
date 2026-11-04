"use client";

import Lottie from "lottie-react";
import { ExternalLink, Headphones } from "lucide-react";
import { useEffect, useState } from "react";
import horseLottie from "../../../../public/lottie/horse.json";

type Spotify = {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
};

type Chess = {
  username: string;
  avatar: string;
  ratings: { rapid: number | null; blitz: number | null; bullet: number | null };
};

export default function OffClock() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <SpotifyCard />
      <ChessCard />
    </div>
  );
}

function SpotifyCard() {
  const [song, setSong] = useState<Spotify | null>(null);

  useEffect(() => {
    const load = () =>
      fetch("/api/spotify", { cache: "no-store" })
        .then((r) => r.json())
        .then(setSong)
        .catch(() => setSong({ isPlaying: false }));
    load();
    const id = window.setInterval(load, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="comic-card halftone-soft relative flex -rotate-[0.6deg] flex-col !bg-[var(--tint-3)] p-5">
      <span className="font-display absolute -top-4 right-4 rotate-3 rounded-md border-[2.5px] border-[var(--ink)] bg-[#1DB954] px-2 text-xl text-[#fff]">
        ♪ Now playing
      </span>
      <p className="flex items-center gap-2 text-sm font-bold">
        <span className="relative flex size-2">
          {song?.isPlaying && (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#1DB954] opacity-60" />
          )}
          <span className={`relative inline-flex size-2 rounded-full ${song?.isPlaying ? "bg-[#1DB954]" : "bg-[var(--border)]"}`} />
        </span>
        {song?.isPlaying ? "Listening on Spotify right now" : "Spotify"}
      </p>

      {!song ? (
        <div className="mt-4 flex gap-4">
          <div className="size-24 animate-pulse rounded-md bg-[var(--surface-strong)]" />
          <div className="flex-1 space-y-2 pt-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--surface-strong)]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--surface-strong)]" />
          </div>
        </div>
      ) : song.isPlaying && song.title ? (
        <a href={song.songUrl} target="_blank" rel="noreferrer" className="group mt-4 flex items-center gap-4">
          {song.albumImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={song.albumImageUrl}
              alt=""
              className="size-28 shrink-0 rounded-full border-[5px] border-[var(--ink)] object-cover shadow-[3px_3px_0_var(--ink)] animate-[spin_8s_linear_infinite]"
            />
          ) : (
            <div className="grid size-24 shrink-0 place-items-center rounded-md bg-[var(--surface-strong)]">
              <Headphones className="size-8 text-[var(--muted)]" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-display truncate text-3xl group-hover:text-[var(--valorant-red)]">{song.title}</p>
            <p className="truncate font-semibold">{song.artist}</p>
            {song.album && <p className="truncate text-sm text-[var(--muted)]">{song.album}</p>}
            <div aria-hidden className="mt-3 flex h-4 items-end gap-1">
              {[0, 150, 300, 450, 600].map((d) => (
                <span
                  key={d}
                  className="w-1.5 rounded-sm border border-[var(--ink)] bg-[#1DB954] animate-[eq_0.9s_ease-in-out_infinite]"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </div>
          </div>
        </a>
      ) : (
        <div className="mt-4 flex flex-1 items-center gap-4 font-medium">
          <div className="grid size-24 shrink-0 place-items-center rounded-full border-[3px] border-dashed border-[var(--ink)] bg-[var(--surface)]">
            <Headphones className="size-8" aria-hidden />
          </div>
          <p>
            Nothing playing right now — probably deep in code, or in a chess game.
            <br />
            <span className="text-sm">Check back in a bit, this updates live.</span>
          </p>
        </div>
      )}
    </div>
  );
}

function ChessCard() {
  const [data, setData] = useState<Chess | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/chess")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  const username = data?.username ?? "Himan879";
  const ratings = [
    { label: "Rapid", icon: "♟", value: data?.ratings.rapid },
    { label: "Blitz", icon: "⚡", value: data?.ratings.blitz },
    { label: "Bullet", icon: "•", value: data?.ratings.bullet },
  ];

  return (
    <div className="comic-card relative flex rotate-[0.6deg] flex-col p-5" style={{ background: "repeating-conic-gradient(var(--surface) 0 25%, var(--surface-strong) 0 50%) 0 0 / 40px 40px" }}>
      <span className="font-display absolute -top-4 left-4 -rotate-3 rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--ink)] px-2 text-xl text-[var(--yellow)]">
        ♞ Chess duel
      </span>
      <div aria-hidden className="pointer-events-none absolute -right-3 -top-6 size-28">
        <Lottie animationData={horseLottie} loop />
      </div>
      <div className="mt-4 flex items-center gap-3">
        {data?.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.avatar} alt="" className="size-14 rounded-lg border-[2.5px] border-[var(--ink)] object-cover" />
        )}
        <p className="font-display rounded bg-[var(--surface)] px-1 text-3xl">{username}</p>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {ratings.map((r) => (
          <div key={r.label} className="rounded-lg border-[2.5px] border-[var(--ink)] bg-[var(--surface)] p-3 text-center shadow-[3px_3px_0_var(--ink)]">
            <dt className="text-xs font-bold">
              {r.icon} {r.label}
            </dt>
            <dd className="font-display mt-1 text-4xl">
              {r.value ?? (data || failed ? "—" : "…")}
            </dd>
          </div>
        ))}
      </dl>
      <a
        href={`https://www.chess.com/member/${username}`}
        target="_blank"
        rel="noreferrer"
        className="comic-btn comic-btn-ink mt-5"
      >
        Challenge me to a game <ExternalLink className="size-4" aria-hidden />
      </a>
    </div>
  );
}
