import { ascentSparkCompany } from "@/components/ascentspark-data";
import { btechProjectData } from "@/components/btech-project-data";
import { iitBhuCompany } from "@/components/iitbhu-data";
import { iiitKottayamCompany } from "@/components/iiitkottayam-data";
import { independentProjects } from "@/components/independent-data";
import { innovillaCompany, type Company, type Mission } from "@/components/innovilla-data";

export type { Company };

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Nov 2025" → 202511, "Present" → Infinity, anything unparseable → fallback. */
function monthKey(text: string | undefined, fallback: number): number {
  if (!text) return fallback;
  if (/present/i.test(text)) return Infinity;
  const m = text.trim().match(/^([a-z]{3})[a-z]*\s+(\d{4})$/i);
  if (m) return Number(m[2]) * 100 + MONTHS.indexOf(m[1].toLowerCase()) + 1;
  const y = text.match(/\d{4}/);
  return y ? Number(y[0]) * 100 + 12 : fallback;
}

/** Sort key for a project: [end, start] from "Mon YYYY — Mon YYYY|Present"; falls back to the company's dates. */
function timelineKey(m: Mission, c: Company): [number, number] {
  const [from, to] = m.timeline.split(/\s*[—–-]\s*/);
  const companyEnd = monthKey(c.isCurrent ? "Present" : c.endDate, 0);
  const start = monthKey(from, monthKey(c.joinDate, 0));
  return [monthKey(to ?? from, companyEnd), start];
}

const newestFirst = (a: [number, number], b: [number, number]) => b[0] - a[0] || b[1] - a[1];

/** Same company, projects reordered latest first. */
function withSortedMissions(c: Company): Company {
  const missions = [...c.missions].sort((a, b) => newestFirst(timelineKey(a, c), timelineKey(b, c)));
  return { ...c, missions };
}

/** Work history, newest first. The B.Tech capstone is a project, not a job. */
export const experience: Company[] = [
  ascentSparkCompany,
  innovillaCompany,
  iitBhuCompany,
  iiitKottayamCompany,
].map(withSortedMissions);

/** Months spent in a role. Ended roles count both end months; a current role counts full months so far. */
export function monthsIn(c: Company, now: Date = new Date()): number {
  if (!c.start) return 0;
  const [sy, sm] = c.start.split("-").map(Number);
  if (c.end) {
    const [ey, em] = c.end.split("-").map(Number);
    return (ey - sy) * 12 + (em - sm) + 1;
  }
  return Math.max(0, (now.getFullYear() - sy) * 12 + (now.getMonth() + 1 - sm));
}

/** 17 → "1 yr 5 mos", 12 → "1 yr", 3 → "3 mos". */
export function formatMonths(total: number): string {
  const y = Math.floor(total / 12);
  const m = total % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y > 1 ? "s" : ""}`);
  if (m || !y) parts.push(`${m} mo${m === 1 ? "" : "s"}`);
  return parts.join(" ");
}

/** Total = every role incl. research internships; relevant = industry software roles only. */
export function experienceTotals(now: Date = new Date()) {
  let total = 0;
  let relevant = 0;
  for (const c of experience) {
    const m = monthsIn(c, now);
    total += m;
    if (c.relevant) relevant += m;
  }
  return { total, relevant };
}

export type Education = { level: string; school: string; detail: string; score: string };

export const education: Education[] = [
  {
    level: "B.Tech · 2020 – 2024",
    school: "University Institute of Engineering and Technology (UIET), Kanpur",
    detail: "Information Technology",
    score: "",
  },
  { level: "Intermediate (12th) · 2019", school: "Mahatma JF Public School, Varanasi", detail: "Senior secondary", score: "74%" },
  { level: "High School (10th) · 2017", school: "Mahatma JF Public School, Varanasi", detail: "Secondary", score: "9.4 CGPA" },
];

export type ProjectEntry = Mission & { company: string; logo: string };

/** Every project across companies: featured first, then latest first. */
export const allProjects: ProjectEntry[] = [...experience, independentProjects, btechProjectData]
  .flatMap((c) => c.missions.map((m) => ({ entry: { ...m, company: m.context ?? c.name, logo: c.logo }, key: timelineKey(m, c) })))
  .sort((a, b) => Number(!!b.entry.featured) - Number(!!a.entry.featured) || newestFirst(a.key, b.key))
  .map((p) => p.entry);

export type SkillGroup = { title: string; skills: string[] };

export const skillGroups: SkillGroup[] = [
  { title: "Languages", skills: ["JavaScript", "TypeScript", "C++", "PHP", "Python", "SQL"] },
  { title: "Frontend", skills: ["Next.js", "React", "Angular", "Tailwind CSS", "Framer Motion", "Three.js", "Responsive Design"] },
  { title: "Backend", skills: ["Laravel", "Node.js", "Nest.js", "REST APIs", "Authentication"] },
  { title: "Real-time & data", skills: ["LiveKit", "Amazon Chime SDK", "TanStack Query", "Firebase"] },
  { title: "AI & voice", skills: ["Gemini", "Groq", "Sarvam AI", "Twilio", "Claude Code", "Codex"] },
  { title: "Databases", skills: ["MySQL", "PostgreSQL", "MongoDB", "SQLite", "Prisma", "Drizzle"] },
  { title: "Mobile, hardware & tools", skills: ["React Native", "Flutter", "Raspberry Pi", "IoT", "Docker", "Playwright", "Git", "Postman", "Figma"] },
];

/** Projects whose stack mentions the skill (loose match: "Laravel" ↔ "Laravel APIs"). */
export function projectsUsing(skill: string): ProjectEntry[] {
  const s = skill.toLowerCase();
  return allProjects.filter((p) =>
    p.techStack.some((t) => {
      const tl = t.toLowerCase();
      return tl.includes(s) || s.includes(tl);
    }),
  );
}

/** The headline achievement, shown large above the others. */
export const finalist = {
  title: "Top 500 Finalist",
  event: "India Runs on Voice Grand Finale · Scaler × Wispr Flow",
  date: "13 December 2026",
  body: "From more than 1 lakh teams in Round 1 to the final 500. We got there with Supplier Chaser, a voice AI that phones suppliers in seven languages, from Hindi to Tamil, so small manufacturers don't have to. Built with Esha Kar as Team Class A.",
  /** How the field narrowed, round by round. `width` is the bar length in %, for show rather than to scale. */
  rounds: [
    { name: "Round 1", count: "1 lakh+", note: "teams", width: 100 },
    { name: "Round 2", count: "30,000+", note: "teams", width: 55 },
    { name: "Round 3 · Final", count: "500", note: "teams, including ours 🎉", width: 18 },
  ],
  certificatePdf: "/images/achievements/india-runs-on-voice-certificate.pdf",
  demo: "https://youtu.be/7Q1gH7WZqeY",
  repo: "https://github.com/HiMaN108/supplier-chaser",
};

export type Achievement = { title: string; body: string; tag: string; link?: { label: string; href: string } };

export const achievements: Achievement[] = [
  {
    title: "Sellio Contributors Hub",
    body: "Recognised on Sellio.in's official contributors page for my work on Razorpay payments, faster seller payouts and the Delhivery shipping integration.",
    tag: "Recognition",
    link: { label: "See the contributors page", href: "https://sellio.in/contributors-hub" },
  },
  { title: "99.9% session reliability", body: "Integrated Amazon Chime SDK real-time classes and kept sessions stable at scale.", tag: "Real-time" },
  { title: "~40% faster joins", body: "Low-latency 1:1 Quick Live sessions with LiveKit cut join time by about 40%.", tag: "Performance" },
  { title: "~35% fewer API calls", body: "TanStack Query and caching removed redundant requests and sped pages up ~30%.", tag: "Performance" },
  { title: "Shipped on Samsung TV", body: "SSEN, an OTT sports app with full remote-control spatial navigation on Tizen.", tag: "Shipped" },
  { title: "Research at IIT BHU & IIIT Kottayam", body: "IoT + MERN systems on Raspberry Pi that improved decision speed 40% and crop yield 50%.", tag: "Research" },
];

export type Channel = {
  name: string;
  handle: string;
  href: string;
  reply: string;
  /** Used for the small colored dot; keeps the page calm but scannable. */
  color: string;
  primary?: boolean;
};

export const EMAIL = "him2000.maurya@gmail.com";

export const channels: Channel[] = [
  { name: "Email", handle: EMAIL, href: `mailto:${EMAIL}`, reply: "within a few hours", color: "var(--cyan)", primary: true },
  { name: "WhatsApp", handle: "+91 80815 34758", href: "https://wa.me/918081534758", reply: "usually under a minute", color: "var(--green)", primary: true },
  { name: "LinkedIn", handle: "himanshu-maurya", href: "https://www.linkedin.com/in/himanshu-maurya-81a92b200/", reply: "within a day", color: "var(--valorant-red)", primary: true },
  { name: "Discord", handle: "Join my server", href: "https://discord.gg/mrUh4rfnY", reply: "a few minutes", color: "var(--violet)" },
  { name: "GitHub", handle: "HiMaN108", href: "https://github.com/HiMaN108", reply: "code speaks", color: "var(--foreground)" },
  { name: "X (Twitter)", handle: "@HiMaN108", href: "https://x.com/HiMaN108", reply: "a couple of days", color: "var(--muted)" },
  { name: "Reddit", handle: "u/Top_Sundae8258", href: "https://www.reddit.com/user/Top_Sundae8258/", reply: "within 12 hours", color: "var(--orange)" },
  { name: "LeetCode", handle: "HiMaN810", href: "https://leetcode.com/u/HiMaN810", reply: "see my solutions", color: "var(--amber)" },
  { name: "Codeforces", handle: "HiM69CoDe", href: "https://codeforces.com/profile/HiM69CoDe", reply: "see my contests", color: "var(--purple)" },
  { name: "Chess.com", handle: "Himan879", href: "https://www.chess.com/member/Himan879", reply: "challenge me", color: "var(--green)" },
];
