"use client";

import { Check, Copy, Download, Loader2, Mail, Send } from "lucide-react";
import { useState } from "react";
import type { IconType } from "react-icons";
import { FaDiscord, FaGithub, FaLinkedin, FaReddit, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { SiChessdotcom, SiCodeforces, SiLeetcode } from "react-icons/si";
import { channels, EMAIL } from "@/lib/profile";

/** Brand icon + brand color per channel (keyed by channel name). */
const channelIcons: Record<string, { Icon: IconType | typeof Mail; color: string }> = {
  Email: { Icon: Mail, color: "var(--cyan)" },
  WhatsApp: { Icon: FaWhatsapp, color: "#25d366" },
  LinkedIn: { Icon: FaLinkedin, color: "#0a66c2" },
  Discord: { Icon: FaDiscord, color: "#5865f2" },
  GitHub: { Icon: FaGithub, color: "var(--foreground)" },
  "X (Twitter)": { Icon: FaXTwitter, color: "var(--foreground)" },
  Reddit: { Icon: FaReddit, color: "#ff4500" },
  LeetCode: { Icon: SiLeetcode, color: "#ffa116" },
  Codeforces: { Icon: SiCodeforces, color: "#1f8acb" },
  "Chess.com": { Icon: SiChessdotcom, color: "#81b64c" },
};

function ChannelIcon({ name, fallback, size }: { name: string; fallback: string; size: "lg" | "sm" }) {
  const entry = channelIcons[name];
  if (!entry) {
    return (
      <span
        aria-hidden
        className={`${size === "lg" ? "size-5" : "size-3"} shrink-0 rounded-full border-2 border-[var(--ink)]`}
        style={{ background: fallback }}
      />
    );
  }
  const { Icon, color } = entry;
  return size === "lg" ? (
    <span
      aria-hidden
      className="grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--surface)] shadow-[2px_2px_0_var(--ink)] transition group-hover:-rotate-6"
    >
      <Icon className="size-5" style={{ color }} />
    </span>
  ) : (
    <Icon aria-hidden className="size-4 shrink-0" style={{ color }} />
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  };

  const primary = channels.filter((c) => c.primary);
  const rest = channels.filter((c) => !c.primary);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <ul className="space-y-4">
          {primary.map((c) => (
            <li key={c.name}>
              <a
                href={c.href}
                target="_blank"
                rel="noreferrer"
                className="comic-card comic-hover group flex items-center gap-4 p-4"
              >
                <ChannelIcon name={c.name} fallback={c.color} size="lg" />
                <span className="min-w-0 flex-1">
                  <span className="font-display block text-2xl">{c.name}</span>
                  <span className="block truncate text-sm font-medium">{c.handle}</span>
                </span>
                <span className="comic-chip hidden !bg-[var(--yellow)] text-[var(--on-yellow)] !text-xs sm:inline-flex">⏱ {c.reply}</span>
                <span aria-hidden className="font-display text-2xl transition group-hover:translate-x-1">→</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="comic-btn comic-btn-sm"
          >
            {copied ? <Check className="size-4 text-[var(--green)]" /> : <Copy className="size-4" />}
            {copied ? "Copied!" : "Copy email"}
          </button>
          <a
            href="/images/HimanshuResume.pdf"
            download="Himanshu_Maurya_Resume.pdf"
            className="comic-btn comic-btn-sm comic-btn-red"
          >
            <Download className="size-4" /> Download resume
          </a>
        </div>

        <p className="font-display mt-10 text-2xl">Also find me on…</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {rest.map((c) => (
            <li key={c.name}>
              <a
                href={c.href}
                target="_blank"
                rel="noreferrer"
                title={`${c.handle} — ${c.reply}`}
                className="comic-btn comic-btn-sm w-full !justify-start"
              >
                <ChannelIcon name={c.name} fallback={c.color} size="sm" />
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="comic-card relative rotate-[0.4deg] !bg-[var(--tint-1)] p-5 sm:p-6">
        <span className="burst absolute -right-4 -top-7 size-20 rotate-12 text-base">
          SAY
          <br />
          HI!
        </span>
        <h3 className="font-display text-4xl">Send a message</h3>
        <p className="text-sm font-medium">It lands straight in my inbox. ✉️</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" placeholder="Your name" />
          <Field label="Email" name="email" type="email" placeholder="you@company.com" />
        </div>
        <div className="mt-4">
          <Field label="Subject" name="subject" placeholder="Job opportunity, freelance project, or just hi" />
        </div>
        <label className="mt-4 block text-sm font-bold">
          Message
          <textarea
            required
            name="message"
            rows={5}
            placeholder="Tell me a bit about it…"
            className="comic-input mt-1 resize-y"
          />
        </label>
        <button
          type="submit"
          disabled={state === "sending"}
          className="comic-btn comic-btn-yellow mt-6 w-full text-lg"
        >
          {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        <p role="status" className="mt-3 min-h-5 text-center text-sm">
          {state === "sent" && <span className="font-display text-2xl text-[var(--green)]">KA-CHING! Message received 🙌</span>}
          {state === "error" && (
            <span className="text-[var(--color-red-500)]">That didn&apos;t go through — try WhatsApp or email instead.</span>
          )}
        </p>
      </form>
    </div>
  );
}

function Field({ label, name, type = "text", placeholder }: { label: string; name: string; type?: string; placeholder: string }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input required name={name} type={type} placeholder={placeholder} className="comic-input mt-1" />
    </label>
  );
}
