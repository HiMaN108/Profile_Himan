"use client";

import { Alignment, EventType, Fit, Layout, StateMachineInputType, useRive, type Rive } from "@rive-app/react-canvas";
import { useEffect, useState } from "react";

type InputInfo = { name: string; type: StateMachineInputType };
type Contents = { artboard: string; machines: { name: string; inputs: InputInfo[] }[]; animations: string[] }[];

/**
 * Dev playground: load any .riv file, see what's inside, and poke every
 * state-machine input. Used to evaluate characters before wiring them into
 * the hero card.
 */
export default function RiveLab({ initialSrc }: { initialSrc: string }) {
  const [src, setSrc] = useState(initialSrc);
  const [draft, setDraft] = useState(initialSrc);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="comic-title text-5xl">Rive Lab</h1>
      <p className="speech mt-4 font-medium">
        Paste a .riv URL (or a path under /public) and every state-machine input below becomes a control.
      </p>
      <form
        className="mt-8 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setSrc(draft.trim());
        }}
      >
        <input className="comic-input" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button className="comic-btn comic-btn-yellow">Load</button>
      </form>
      <Viewer key={src} src={src} />
    </main>
  );
}

function Viewer({ src }: { src: string }) {
  const [contents, setContents] = useState<Contents | null>(null);
  const [artboard, setArtboard] = useState<string | undefined>();
  const [machine, setMachine] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<string[]>([]);

  const [rive, setRive] = useState<Rive | null>(null);
  const log = (line: string) => setEvents((prev) => [`${new Date().toLocaleTimeString()} ${line}`, ...prev].slice(0, 12));

  // Read the file's contents once it loads; default to the first artboard + state machine.
  const onReady = (r: Rive) => {
    setRive(r);
    if (contents) return;
    const c: Contents = (r.contents.artboards ?? []).map((a) => ({
      artboard: a.name,
      animations: a.animations,
      machines: a.stateMachines.map((m) => ({ name: m.name, inputs: m.inputs })),
    }));
    setContents(c);
    if (!artboard && c[0]) {
      setArtboard(c[0].artboard);
      setMachine(c[0].machines[0]?.name);
    }
  };

  const current = contents?.find((c) => c.artboard === artboard);

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="comic-card halftone aspect-square min-w-0 overflow-hidden !bg-[var(--tint-1)]">
        {error ? (
          <p className="p-6 font-bold">{error}</p>
        ) : (
          // Remount whenever the artboard/state machine changes: useRive only reads its params once.
          <Player key={`${artboard}|${machine}`} src={src} artboard={artboard} machine={machine} onReady={onReady} onError={setError} log={log} />
        )}
      </div>

      <div className="space-y-4">
        {contents && (
          <div className="comic-card p-4 text-sm">
            <p className="font-display text-2xl">What&apos;s inside</p>
            <label className="mt-2 block font-bold">
              Artboard
              <select
                className="comic-input mt-1"
                value={artboard}
                onChange={(e) => {
                  const a = contents.find((c) => c.artboard === e.target.value);
                  setArtboard(e.target.value);
                  setMachine(a?.machines[0]?.name);
                }}
              >
                {contents.map((c) => (
                  <option key={c.artboard}>{c.artboard}</option>
                ))}
              </select>
            </label>
            <label className="mt-2 block font-bold">
              State machine
              <select className="comic-input mt-1" value={machine ?? ""} onChange={(e) => setMachine(e.target.value || undefined)}>
                <option value="">(none)</option>
                {current?.machines.map((m) => (
                  <option key={m.name}>{m.name}</option>
                ))}
              </select>
            </label>
            {current && current.animations.length > 0 && (
              <p className="mt-2">
                <span className="font-bold">Animations:</span> {current.animations.join(", ")}
              </p>
            )}
          </div>
        )}

        {rive && machine && <Inputs rive={rive} machine={machine} />}

        {events.length > 0 && (
          <div className="comic-card p-4 text-sm">
            <p className="font-display text-2xl">Events &amp; states</p>
            <ul className="mt-1 font-mono text-xs">
              {events.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function Player({
  src,
  artboard,
  machine,
  onReady,
  onError,
  log,
}: {
  src: string;
  artboard?: string;
  machine?: string;
  onReady: (r: Rive) => void;
  onError: (e: string | null) => void;
  log: (line: string) => void;
}) {
  const { rive, RiveComponent } = useRive(
    {
      src,
      artboard,
      stateMachine: machine,
      autoplay: true,
      // Files built with data binding (view models) only react once bound.
      autoBind: true,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
      onLoadError: () => onError("Couldn't load that file."),
    },
    { useDevicePixelRatio: true },
  );

  useEffect(() => {
    if (!rive) return;
    onReady(rive);
    if (process.env.NODE_ENV !== "production") (window as unknown as { __rive?: Rive }).__rive = rive; // for debugging
    // Rive events (fired by the file) and state changes (what the character is doing).
    const onEvent = (e: { data?: unknown }) => log(`event → ${(e.data as { name?: string } | undefined)?.name ?? "?"}`);
    const onState = (e: { data?: unknown }) =>
      log(`state → ${Array.isArray(e.data) ? (e.data as string[]).join(", ") : String(e.data)}`);
    rive.on(EventType.RiveEvent, onEvent as never);
    rive.on(EventType.StateChange, onState as never);
    return () => {
      rive.off(EventType.RiveEvent, onEvent as never);
      rive.off(EventType.StateChange, onState as never);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rive]);

  return <RiveComponent className="size-full" />;
}

function Inputs({ rive, machine }: { rive: Rive; machine: string }) {
  const [, force] = useState(0);
  const inputs = rive.stateMachineInputs(machine) ?? [];
  if (inputs.length === 0) {
    return <p className="comic-card p-4 text-sm font-medium">This state machine has no inputs. It may react to clicks/hover inside the canvas instead — try it.</p>;
  }
  return (
    <div className="comic-card p-4 text-sm">
      <p className="font-display text-2xl">Controls ({inputs.length})</p>
      <ul className="mt-2 space-y-2">
        {inputs.map((input) => (
          <li key={input.name} className="flex items-center justify-between gap-3">
            <span className="font-bold">
              {input.name}{" "}
              <span className="font-normal text-[var(--muted)]">
                ({StateMachineInputType[input.type]})
              </span>
            </span>
            {input.type === StateMachineInputType.Trigger && (
              <button className="comic-btn comic-btn-sm" onClick={() => input.fire()}>
                Fire
              </button>
            )}
            {input.type === StateMachineInputType.Boolean && (
              <button
                className={`comic-btn comic-btn-sm ${input.value ? "comic-btn-yellow" : ""}`}
                onClick={() => {
                  input.value = !input.value;
                  force((n) => n + 1);
                }}
              >
                {input.value ? "On" : "Off"}
              </button>
            )}
            {input.type === StateMachineInputType.Number && (
              <input
                type="range"
                min={0}
                max={100}
                defaultValue={Number(input.value)}
                onChange={(e) => (input.value = Number(e.target.value))}
                className="w-40"
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
