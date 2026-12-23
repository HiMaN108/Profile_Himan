import {
  BellRing,
  Database,
  Languages,
  MessageSquareQuote,
  Mic,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { Company } from "./innovilla-data";

/** Projects built outside a job: hackathons and self-driven work. */
export const independentProjects: Company = {
  name: "Independent projects",
  url: "https://github.com/HiMaN108",
  logo: "",
  joinDate: "2026",
  role: "Builder",
  isCurrent: false,
  workMode: "remote",
  missions: [
    {
      id: "supplier-chaser",
      title: "Supplier Chaser",
      subtitle: "Voice AI that phones suppliers for small Indian manufacturers",
      context: "Build for Bharat · Scaler × Wispr Flow",
      featured: true,
      status: "ACTIVE",
      role: "Team Class A — built with Esha Kar (team lead)",
      timeline: "Nov 2026 — Dec 2026",
      objective:
        "Purchase teams spend their mornings calling suppliers to ask \"has my order been dispatched?\". With Supplier Chaser the buyer says one sentence, and the AI calls every supplier in their own language, asks about dispatch dates and shortages, and reports back.",
      impact: "🏆 Top 500 Finalist · India Runs on Voice",
      image: {
        src: "/images/projects/supplier-chaser.webp",
        alt: "Supplier Chaser landing page: “Suppliers don’t check portals. They pick up the phone.” beside a phone showing a Hindi call",
      },
      liveUrl: "https://supplier-chaser-production.up.railway.app",
      repoUrl: "https://github.com/HiMaN108/supplier-chaser",
      videoUrl: "https://youtu.be/7Q1gH7WZqeY",
      techStack: ["Next.js", "TypeScript", "Gemini", "Sarvam AI", "Twilio", "Drizzle", "SQLite", "Tailwind CSS", "Docker"],
      dataLogs: [
        {
          name: "Pitch_Deck.pdf",
          url: "https://github.com/HiMaN108/supplier-chaser/blob/HEAD/docs/Supplier-Chaser-Pitch-Deck.pdf",
        },
      ],
      features: [
        {
          name: "Speaks the supplier's language",
          icon: Languages,
          detail: "Calls in Hindi, Punjabi, Tamil, Gujarati, Bengali, Marathi and English using Sarvam speech-to-text and text-to-speech.",
        },
        {
          name: "One sentence starts it",
          icon: Mic,
          detail: "The buyer speaks a command, the assistant reads the plan back, and calls begin only after a yes.",
        },
        {
          name: "Free-form replies → clean data",
          icon: PhoneCall,
          detail: "Each reply becomes a status, promised date and delay reason, followed by a WhatsApp confirmation.",
        },
        {
          name: "Five AI models in line",
          icon: ShieldCheck,
          detail: "Gemini, Groq, Mistral, Kimi and Claude back each other up. A call the AI can't read is marked unclear for a person, never guessed.",
        },
      ],
      intelReport: {
        problem: "Small manufacturers chase order updates by phone, because their suppliers don't use portals.",
        execution: "A voice agent in Next.js with Twilio calling, Sarvam AI speech, a multi-model fallback chain, and a live order dashboard.",
        aftermath: "Went from 1 lakh+ teams in Round 1, through 30,000+ teams in Round 2, to the final 500 at the India Runs on Voice Grand Finale. The same agent also runs a tiffin service and a clinic.",
      },
      accentColor: "var(--green)",
    },
    {
      id: "azzurro-review-insights",
      title: "Azzurro Review Insights",
      subtitle: "Booking.com reviews turned into weekly actions for hotel staff",
      context: "Independent project",
      status: "SHIPPED",
      role: "Full-stack developer",
      timeline: "Nov 2026",
      objective:
        "Collects public Booking.com reviews for four Azzurro Hotels properties in Sydney and shows operations staff how they're doing, what's going wrong, what guests actually said, and what to do about it.",
      impact: "9,263 reviews collected across 4 hotels",
      liveUrl: "",
      repoUrl: "https://github.com/HiMaN108/azzurro-review-insights",
      techStack: ["Next.js", "Nest.js", "PostgreSQL", "Playwright", "TypeScript", "Prisma", "Groq", "Gemini", "Docker"],
      dataLogs: [],
      features: [
        {
          name: "Self-healing collector",
          icon: RefreshCw,
          detail: "A Playwright collector with a fallback strategy. It spots when Booking serves a partial list and back-fills the gaps.",
        },
        {
          name: "Ask the reviews",
          icon: MessageSquareQuote,
          detail: "Ask a question in plain English and get recommendations backed by real guest quotes. Figures are checked against the statistics.",
        },
        {
          name: "Urgent flags",
          icon: BellRing,
          detail: "AI plus a multilingual keyword safety net surfaces pests, theft and safety issues for a manager.",
        },
        {
          name: "Traceable numbers",
          icon: Database,
          detail: "Every topic tag stores the exact sentence behind it, so staff can see where a number came from.",
        },
      ],
      intelReport: {
        problem: "Guest feedback was spread over thousands of reviews, with no simple weekly view for non-technical staff.",
        execution: "A pnpm monorepo: NestJS API and collector, PostgreSQL, a Next.js dashboard, and AI tagging that falls back from Groq to Gemini to keyword rules.",
        aftermath: "Three years of reviews organised into 10 operational topics, with 44 unit tests covering the tricky parts.",
      },
      accentColor: "var(--cyan)",
    },
  ],
};
