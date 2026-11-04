export type ArmoryType = "Freelance" | "Assignment" | "Business";

export type ArmoryItem = {
  id: string;
  title: string;
  type: ArmoryType;
  status: string;
  brief: string;
  tech: string[];
  link?: string;
  /** Source code on GitHub. */
  repo?: string;
  /** Walkthrough / demo recording. */
  videoUrl?: string;
  companyLink?: string;
  accent: string;
  logo?: string;
  timeline?: string;
};

export const armoryItems: ArmoryItem[] = [
  // Freelance
  {
    id: "stophermedia",
    title: "StopherMedia",
    type: "Freelance",
    status: "ACTIVE",
    brief:
      "We're your outsourced team for media, content, design, and website support — delivered by a dedicated remote team. No hiring. No overhead. Just execution.",
    tech: ["Next.js", "Tailwind", "Content Systems"],
    accent: "var(--cyan)",
    link: "https://stophermedia.com/",
    companyLink: "https://stophermedia.com/",
  },
  {
    id: "avatar-dance-studio",
    title: "Avatar Dance Studio",
    type: "Freelance",
    status: "COMPLETED",
    brief:
      "A browser studio for a client that makes a 3D avatar dance in sync with any song and exports it as an MP4 with the mixed audio. Beat detection, beat-locked choreography, a multi-track mixer and a camera director, all in the browser.",
    tech: ["React", "Three.js", "Web Audio", "WebCodecs", "Zustand"],
    accent: "var(--orange)",
    link: "https://videomixingtone.vercel.app/",
    repo: "https://github.com/HiMaN108/3d_Video_mixing",
    timeline: "Oct 2026",
  },

  // Assignments / Tactical
  {
    id: "tuf-assignment",
    title: "Interactive Wall Calendar",
    type: "Assignment",
    status: "COMPLETED",
    brief:
      "A high-fidelity frontend assignment for takeUforward. Features a fully interactive wall calendar with integrated sticky notes, state persistence, and a custom design system.",
    tech: ["Next.js", "TailwindCSS", "Lucide React"],
    accent: "var(--violet)",
    link: "https://takeu-forward-frontend-assignment.vercel.app/",
    companyLink: "https://takeuforward.org/",
    logo: "/images/takeUForward_logo.png",
    timeline: "4 Hours",
  },
  {
    id: "ajaia-docs",
    title: "Ajaia Docs",
    type: "Assignment",
    status: "COMPLETED",
    brief:
      "A lightweight Google Docs-style editor: rich text with autosave, .txt/.md/.docx import, Markdown export, and sharing as Viewer or Editor with access enforced on the server. Covered by 36 unit/integration tests plus Playwright e2e.",
    tech: ["Next.js 16", "Tiptap", "Drizzle", "SQLite / Turso", "Zod"],
    accent: "var(--green)",
    link: "https://ajaia-docs-six-gules.vercel.app",
    repo: "https://github.com/HiMaN108/ajaia-docs",
    videoUrl: "https://www.youtube.com/watch?v=NGd3ZzasgFQ",
    timeline: "Nov 2026",
  },

  // Business (Banarasi Saree)
  {
    id: "banarasi-saree",
    title: "Varanasi Silk Hub",
    type: "Business",
    status: "MISSION_PLANNING",
    brief:
      "Launching traditional Banarasi Saree artistry on the Amazon India marketplace. Managing domestic supply chains and local artisan sourcing for the Indian market.",
    tech: ["Marketplace Strategy", "Domestic Logistics", "Indian Sourcing"],
    accent: "var(--valorant-red)",
  },
];

export const youtubeStats = {
  subscribers: "1.2K",
  totalViews: "45K+",
  latestVideo: {
    title: "How I built a Tactical Portfolio with Next.js",
    views: "2.5K",
    date: "2 days ago",
    thumbnail:
      "https://images.unsplash.com/photo-1614332287897-cdc485fa562d?q=80&w=2070&auto=format&fit=crop",
  },
};
