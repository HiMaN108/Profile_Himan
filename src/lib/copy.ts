import type { SectionId } from "@/lib/sections";

type SectionCopy = { label: string; title: string; description: string };

/** All Paper-page wording in one place. */
export const copy = {
  hero: {
    badge: "Currently at AscentSpark · Open to work in any stack",
    /** Rotates after "The …" in the hero. Keep them short and punchy. */
    roles: [
      "Software Developer",
      "Stack-Agnostic Builder",
      "Idea → Production Engineer",
      "AI-Powered Problem Solver",
      "Bug Whisperer",
      "Pattern Seeker",
    ],
    blurb:
      "I'm a software developer who isn't married to one stack. AI lets me pick up any language or framework fast — and solid fundamentals in DSA, systems and clean architecture are what let me use it well. From real-time classrooms and payment flows in production to IoT on a Raspberry Pi, I learn the pattern, then I ship.",
    motto: "I follow patterns, not time.",
  },
  sections: {
    home: { label: "Home", title: "", description: "" },
    about: {
      label: "About",
      title: "About me",
      description: "From hardware research labs to production web platforms — the short version of my story.",
    },
    experience: {
      label: "Experience",
      title: "Experience",
      description: "Where I've worked and what I owned there. Click a role to see the details.",
    },
    projects: {
      label: "Projects",
      title: "Projects",
      description: "Things I've built and shipped. Filter by tech, or click a skill below to jump here.",
    },
    skills: {
      label: "Skills",
      title: "Skills",
      description: "The stack I use to ship. Click any skill to see the projects where I used it.",
    },
    freelance: {
      label: "Freelance",
      title: "Freelance & side work",
      description: "Client work, assignments and ventures outside the day job. I'm open to new freelance projects.",
    },
    achievements: {
      label: "Achievements",
      title: "Achievements",
      description: "Numbers from real production work, plus live competitive-programming stats.",
    },
    offclock: {
      label: "Hobbies",
      title: "Off the clock",
      description: "What I'm listening to right now, and where you can beat me at chess.",
    },
    contact: {
      label: "Contact",
      title: "Let's talk",
      description: "Pick whichever channel suits you — I reply fastest on WhatsApp and email.",
    },
  } satisfies Record<SectionId, SectionCopy>,
  footer: "Thanks for reading.",
};
