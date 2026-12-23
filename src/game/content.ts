import { independentProjects } from "@/components/independent-data";
import { btechProjectData } from "@/components/btech-project-data";
import { armoryItems } from "@/lib/armory";
import { channels, experience } from "@/lib/profile";

export type ZoneId = "beach" | "jungle" | "cliffs" | "ruins" | "volcano" | "harbor";
export type Zone = { id: ZoneId; index: number; place: string; section: string };
export type InfoKind = "sign" | "block" | "temple" | "chest" | "flag";

type Project = { title: string; description?: string; url?: string };
export type InfoPoint = {
  id: string;
  kind: InfoKind;
  zone: ZoneId;
  title: string;
  body?: string;
  bullets?: string[];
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

const skills = [
  ["Backend Systems", 92],
  ["Real-time Product", 90],
  ["Strategic Thinking", 88],
  ["Frontend Polish", 86],
] as const;

const finalist = "Top 500 Finalist, India Runs on Voice 2026 (Scaler × Wispr Flow)";
const stack = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js", "Blender"];
const descriptions: Record<string, string> = {
  "supplier-chaser": "Voice AI that phones suppliers",
  "azzurro-review-insights": "Hotel review dashboard",
};
const independent = independentProjects.missions.map(({ title, id, liveUrl, repoUrl }) => ({
  title,
  description: descriptions[id],
  url: liveUrl || repoUrl,
}));
const thesis = btechProjectData.missions[0];

export const infoPoints: InfoPoint[] = [
  {
    id: "hello",
    zone: "beach",
    kind: "sign",
    title: "Himanshu Maurya",
    body: "Hi! I’m a software developer at AscentSpark.",
    bullets: [finalist],
  },
  {
    id: "controls",
    zone: "beach",
    kind: "sign",
    title: "How to play",
    body: "Each island has a crystal. Follow the bridges east to Last Harbor.",
    bullets: [
      "Move with WASD, the arrows or the touch stick. Press E or tap a crystal prompt to read.",
      "Hold Space, J or the sword to attack. Dash with Shift, K or the lightning button.",
      "In battle, defeat the guards to open each bridge. Beat Crownclaw and walk to the red flag.",
      "Dodge red attacks. Collect three mangoes to restore one heart.",
      "M toggles sound. Esc pauses or closes a panel.",
    ],
  },
  {
    id: "study",
    zone: "jungle",
    kind: "sign",
    title: "My B.Tech project",
    body: "I built a system to detect and mitigate DDoS attacks.",
    projects: [{ title: thesis.title, url: thesis.pdfUrl }],
  },
  {
    id: "work",
    zone: "jungle",
    kind: "sign",
    title: "Where I’ve worked",
    body: "I’ve worked at IIT BHU, IIIT Kottayam and Innovilla.",
    bullets: ["I’m currently at AscentSpark."],
  },
  {
    id: "independent",
    zone: "jungle",
    kind: "sign",
    title: "On my own",
    body: "I built a voice AI for supplier calls and a hotel review dashboard.",
    projects: independent,
  },
  {
    id: "voice",
    zone: "jungle",
    kind: "sign",
    title: "India Runs on Voice",
    body: "I made the Top 500 in 2026.",
    bullets: [finalist],
  },
  ...skills.map<InfoPoint>(([title, meter]) => ({
    id: title,
    zone: "cliffs",
    kind: "block",
    title,
    meter,
  })),
  {
    id: "stack",
    zone: "cliffs",
    kind: "sign",
    title: "Tech stack",
    body: "What powers this island?",
    bullets: stack,
  },
  ...experience.map<InfoPoint>(({ name, url, isCurrent }) => {
    const title = name.replace(" Private Limited", "");
    return {
      id: title,
      zone: "ruins",
      kind: "temple",
      title,
      body: isCurrent ? "My current role as a software developer." : "Work experience",
      links: [
        { label: "View experience", url: "/#experience" },
        { label: title, url },
      ],
    };
  }),
  {
    id: "projects",
    zone: "ruins",
    kind: "temple",
    title: "Independent projects",
    body: "Supplier Chaser and Azzurro Review Insights",
    projects: independent,
  },
  {
    id: "thesis",
    zone: "ruins",
    kind: "temple",
    title: "B.Tech project",
    body: thesis.title,
    projects: [{ title: thesis.title, url: thesis.pdfUrl }],
  },
  ...armoryItems.map<InfoPoint>(({ id, title, link }) => ({
    id,
    zone: "volcano",
    kind: "chest",
    title,
    links: link ? [{ label: "Open project", url: link }] : undefined,
  })),
  {
    id: "youtube",
    zone: "volcano",
    kind: "chest",
    title: "YouTube channel",
    links: [{ label: "Visit channel", url: "https://www.youtube.com/@Kaitavaplayz" }],
  },
  {
    id: "contact",
    zone: "harbor",
    kind: "flag",
    title: "You made it!",
    body: "Thanks for exploring my island. Let’s talk!",
    links: channels.filter((c) => c.primary).map(({ name, href }) => ({ label: name, url: href })),
  },
];
