/**
 * What the player finds on the island, in order from left to right.
 * Everything is derived from the same data the Paper page uses.
 */
import { ascentSparkCompany } from "@/components/ascentspark-data";
import { btechProjectData } from "@/components/btech-project-data";
import { iiitKottayamCompany } from "@/components/iiitkottayam-data";
import { iitBhuCompany } from "@/components/iitbhu-data";
import type { Company } from "@/components/innovilla-data";
import { innovillaCompany } from "@/components/innovilla-data";
import { armoryItems } from "@/lib/armory";
import { storyBeats } from "@/lib/portfolio";

export type ZoneId = "beach" | "jungle" | "cliffs" | "ruins" | "volcano" | "harbor";

export type Zone = {
  id: ZoneId;
  index: number;
  /** Scenery name shown in the zone banner. */
  place: string;
  /** Which portfolio section this zone holds. */
  section: string;
};

/** How the point looks and is triggered in the world. */
export type InfoKind =
  | "sign" // walk past it
  | "block" // jump into it from below
  | "temple" // walk in front of it
  | "chest" // walk into it
  | "flag"; // the finish

export type Project = {
  title: string;
  subtitle: string;
  role: string;
  timeline: string;
  impact: string;
  tech: string[];
  url?: string;
};

export type InfoPoint = {
  id: string;
  kind: InfoKind;
  zone: ZoneId;
  title: string;
  subtitle?: string;
  body?: string;
  bullets?: string[];
  tags?: string[];
  /** 0–100 power bar, used by skill blocks. */
  meter?: number;
  projects?: Project[];
  links?: { label: string; url: string }[];
};

export const zones: Zone[] = [
  { id: "beach", index: 0, place: "Sunrise Beach", section: "Start" },
  { id: "jungle", index: 1, place: "Whisper Jungle", section: "About me" },
  { id: "cliffs", index: 2, place: "Skyblock Cliffs", section: "Skills" },
  { id: "ruins", index: 3, place: "Old Stone Ruins", section: "Work" },
  { id: "volcano", index: 4, place: "Ember Volcano", section: "Side projects" },
  { id: "harbor", index: 5, place: "Last Harbor", section: "Contact" },
];

const companyPoint = (c: Company): InfoPoint => ({
  id: `work-${c.name}`,
  kind: "temple",
  zone: "ruins",
  title: c.name,
  subtitle: `${c.role} · ${c.joinDate}${c.endDate ? ` – ${c.endDate}` : c.isCurrent ? " – present" : ""}`,
  tags: [c.workMode, ...(c.isCurrent ? ["current"] : [])],
  projects: c.missions.map((m) => ({
    title: m.title,
    subtitle: m.subtitle,
    role: m.role,
    timeline: m.timeline,
    impact: m.impact,
    tech: m.techStack,
    url: m.offline ? undefined : m.liveUrl || undefined,
  })),
});

export const infoPoints: InfoPoint[] = [
  // ── Beach: who this is ──────────────────────────────────────────
  {
    id: "hello",
    kind: "sign",
    zone: "beach",
    title: "Himanshu Maurya",
    subtitle: "Full Stack Developer · Real-time Systems Builder",
    body:
      "I build scalable backend services, real-time systems, and interactive web experiences — currently shipping web platforms at AscentSpark.",
    bullets: ["Shipped on web & Samsung TV", "99.9% session reliability", "30%+ performance gain", "Currently at AscentSpark · open to opportunities"],
  },
  {
    id: "controls",
    kind: "sign",
    zone: "beach",
    title: "How to play",
    bullets: [
      "← → to walk, SPACE to jump (hold for higher)",
      "Walk past signs to read them",
      "Jump into ? blocks from below",
      "↓ or E opens the full details",
      "Collect mangoes and find every secret!",
    ],
  },

  // ── Jungle: the story ───────────────────────────────────────────
  ...storyBeats.map<InfoPoint>((beat, i) => ({
    id: `story-${i}`,
    kind: "sign",
    zone: "jungle",
    title: beat.title,
    subtitle: beat.kicker,
    body: beat.body,
  })),

  // ── Cliffs: skills (jump into the blocks) ───────────────────────
  {
    id: "skill-backend",
    kind: "block",
    zone: "cliffs",
    title: "Backend Systems",
    meter: 92,
    tags: ["APIs", "Auth", "Data", "Services", "Laravel", "Node.js"],
  },
  {
    id: "skill-realtime",
    kind: "block",
    zone: "cliffs",
    title: "Real-time Product",
    meter: 90,
    tags: ["Amazon Chime", "LiveKit", "WebRTC", "Low latency"],
  },
  {
    id: "skill-strategy",
    kind: "block",
    zone: "cliffs",
    title: "Strategic Thinking",
    meter: 88,
    tags: ["DSA", "Systems design", "Chess"],
  },
  {
    id: "skill-frontend",
    kind: "block",
    zone: "cliffs",
    title: "Frontend Polish",
    meter: 86,
    tags: ["React", "Next.js", "Tailwind CSS", "Framer Motion"],
  },
  {
    id: "stack",
    kind: "sign",
    zone: "cliffs",
    title: "Tech stack",
    bullets: [
      "Main: Next.js, React, TypeScript, C++, JavaScript",
      "Support: Node.js, PostgreSQL, Laravel, Nest.js, Flutter",
      "Special: Framer Motion, Three.js, Lottie, Figma",
    ],
  },

  // ── Ruins: work, one temple per company ─────────────────────────
  ...[ascentSparkCompany, innovillaCompany, iitBhuCompany, iiitKottayamCompany, btechProjectData].map(companyPoint),

  // ── Volcano: side projects in chests ────────────────────────────
  ...armoryItems.map<InfoPoint>((item) => ({
    id: `side-${item.id}`,
    kind: "chest",
    zone: "volcano",
    title: item.title,
    subtitle: `${item.type} · ${item.status.replaceAll("_", " ").toLowerCase()}`,
    body: item.brief,
    tags: item.tech,
    links: item.link ? [{ label: "Open", url: item.link }] : undefined,
  })),
  {
    id: "side-youtube",
    kind: "chest",
    zone: "volcano",
    title: "YouTube channel",
    subtitle: "Creator · gaming & build logs",
    body: "I make videos about gaming and building things. Come say hi.",
    links: [{ label: "Visit channel", url: "https://www.youtube.com/@Kaitavaplayz" }],
  },

  // ── Harbor: contact ─────────────────────────────────────────────
  {
    id: "contact",
    kind: "flag",
    zone: "harbor",
    title: "You made it! Let's talk.",
    body: "Thanks for playing through my portfolio. I'd love to hear from you.",
    links: [
      { label: "Email", url: "mailto:him2000.maurya@gmail.com" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/himanshu-maurya-81a92b200/" },
      { label: "WhatsApp", url: "https://wa.me/+918081534758" },
      { label: "Discord", url: "https://discord.gg/mrUh4rfnY" },
      { label: "X (Twitter)", url: "https://x.com/HiMaN108" },
      { label: "Resume (PDF)", url: "/images/HimanshuResume.pdf" },
    ],
  },
];

export const pointsInZone = (zone: ZoneId) => infoPoints.filter((p) => p.zone === zone);
