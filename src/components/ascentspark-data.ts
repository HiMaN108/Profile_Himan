import {
  GraduationCap,
  Mic,
  PlaySquare,
  ShieldCheck,
  Tv,
  Users,
  Video,
  Wallet,
  Zap,
} from "lucide-react";
import type { Company } from "./innovilla-data";

export const ascentSparkCompany: Company = {
  name: "AscentSpark Private Limited",
  url: "https://www.ascentspark.com/",
  logo: "/images/logo-tenyears.gif",
  joinDate: "1 November 2025",
  role: "SDE I (Software Development Engineer I)",
  isCurrent: true,
  workMode: "remote",
  start: "2025-11",
  relevant: true,
  stack: ["Angular", "React", "Next.js", "React Native", "NestJS", "Laravel", "PostgreSQL", "Claude Code"],
  missions: [
    {
      id: "ssen",
      title: "SSEN Samsung TV",
      subtitle: "OTT Platform for Sports & Football",
      status: "SHIPPED",
      role: "React Developer / Smart TV",
      timeline: "Nov 2025 — Dec 2025",
      objective:
        "Worked on a high-performance OTT streaming application for Samsung Smart TVs, focused on live football and sports content.",
      impact: "Shipped on Samsung TV Platform",
      liveUrl: "https://ssen.co/",
      techStack: [
        "React",
        "Norigin Spatial Navigation",
        "Samsung Tizen",
        "Smart TV SDK",
        "Streaming APIs",
      ],
      dataLogs: [
        {
          name: "SSEN_Traffic_Report.pdf",
          url: "https://drive.google.com/file/d/15oj1uqPtOZnMd2t_lL-hu6cYl4LdN9Td/view?usp=drive_link",
        },
      ],
      features: [
        {
          name: "Spatial Navigation System",
          icon: Tv,
          detail:
            "Implemented Norigin Spatial Navigation for seamless D-pad and remote control navigation across the entire TV interface.",
        },
        {
          name: "Live Sports Streaming",
          icon: PlaySquare,
          detail:
            "Integrated live video streaming pipelines for real-time football matches and sports events on Samsung Tizen platform.",
        },
        {
          name: "TV-Optimized UI",
          icon: Zap,
          detail:
            "Worked on responsive layouts optimized for large-screen TV displays with focus management, scroll handling, and remote-friendly interactions.",
        },
      ],
      intelReport: {
        problem:
          "SSEN needed a dedicated Samsung Smart TV application for their OTT sports platform. The challenge was working on a React app that works flawlessly with TV remote controls and D-pad navigation — a completely different interaction model from web or mobile.",
        execution:
          "Worked on the TV application using React with Norigin Spatial Navigation library for handling focus-based navigation. Designed the UI to work on large screens with remote-friendly card layouts, smooth scroll, and fast content loading. Integrated with SSEN's streaming backend for live football and sports content delivery.",
        aftermath:
          "Successfully shipped the application on Samsung's Tizen TV platform. The app delivers smooth live sports streaming with intuitive remote-control navigation, giving SSEN a presence on the Smart TV ecosystem.",
      },
      accentColor: "var(--amber)",
    },
    {
      id: "tutopia-web",
      title: "Tutopia Web App",
      subtitle: "Education Learning Platform — Frontend & API Integration",
      status: "ACTIVE",
      role: "Full Stack Developer",
      timeline: "Jan 2026 — Present",
      objective:
        "Build and integrate core features for the Tutopia learning platform web app including subscriptions, live sessions, KYC, and real-time classroom tools.",
      impact: "Live in Production · Web Platform",
      liveUrl: "https://web.tutopialearningapp.com/",
      techStack: [
        "Next.js",
        "React",
        "Angular",
        "React Native",
        "Laravel APIs",
        "Amazon Chime SDK",
        "Firebase Realtime DB",
        "TanStack Query",
        "Tailwind CSS",
      ],
      dataLogs: [
        {
          name: "Tutopia_Web_Traffic_Report.pdf",
          url: "https://drive.google.com/file/d/1TTcTO2jYu8uDmkEsz0dwkwQJSWmNcn6y/view?usp=drive_link",
        },
      ],
      features: [
        {
          name: "Quick Live Sessions (1:1)",
          icon: Video,
          detail:
            "Built one-to-one live session meetings powered by wallet transactions. Students can instantly connect with tutors through a real-time booking and joining flow.",
        },
        {
          name: "Subscription & Finance KYC",
          icon: Wallet,
          detail:
            "Implemented the complete subscription purchase flow and integrated finance KYC verification for tutor payouts and wallet operations.",
        },
        {
          name: "Amazon Chime SDK Live Classes",
          icon: Users,
          detail:
            "Integrated Amazon Chime SDK for large-scale live classroom sessions with real-time audio/video, achieving 99.9% session reliability.",
        },
        {
          name: "Raise Hand & Screen Share",
          icon: ShieldCheck,
          detail:
            "Built student raise-hand feature and screen sharing request system using Firebase Realtime Database for instant status synchronization between students and teachers.",
        },
      ],
      intelReport: {
        problem:
          "Tutopia's web application needed critical features to match and extend its mobile app (1M+ downloads). The platform required real-time 1:1 tutoring sessions, a subscription payment flow, KYC compliance for financial operations, and robust live classroom tools — all integrated with existing Laravel backend APIs.",
        execution:
          "Started by building the Laravel API endpoints for Quick Live sessions, then switched to the frontend to integrate everything. Built the subscription flow end-to-end, implemented finance KYC verification, and created the Quick Live 1:1 session feature powered by wallet transactions. Integrated Amazon Chime SDK for live classes and added real-time raise-hand and screen-sharing request features using Firebase Realtime Database for instant status updates between participants.",
        aftermath:
          "The web app is now live in production at web.tutopialearningapp.com, serving students and tutors with real-time sessions, subscription management, and live classroom interactions. Optimized API performance by ~30% with TanStack Query and caching, reducing redundant API calls by ~35%.",
      },
      accentColor: "var(--cyan)",
    },
    {
      id: "tutopia-ai",
      title: "AI Spoken Learning",
      subtitle: "Real-time AI Agent for Spoken English Practice",
      status: "SHIPPED",
      role: "Frontend Developer / LiveKit Integration",
      timeline: "Jan 2026 — Feb 2026",
      objective:
        "Integrate LiveKit for real-time AI-powered spoken learning sessions where an AI agent tests and coaches users on spoken English.",
      impact: "Real-time AI Voice Sessions",
      liveUrl: "https://ai.tutopia.in/login",
      offline: {
        note: "ai.tutopia.in is currently offline, so there's no live link right now. Ask me for a walkthrough of the LiveKit voice-session flow I built.",
      },
      techStack: ["Next.js", "LiveKit", "AI Voice Agent", "Real-time Audio"],
      dataLogs: [],
      features: [
        {
          name: "LiveKit Voice Integration",
          icon: Mic,
          detail:
            "Integrated LiveKit SDK for ultra-low-latency real-time audio communication between users and the AI agent, cutting join time by ~40%.",
        },
        {
          name: "AI Agent Testing Flow",
          icon: GraduationCap,
          detail:
            "Built the frontend interface for the AI agent that evaluates spoken English in real-time, providing instant feedback and scoring.",
        },
        {
          name: "Session Management",
          icon: Zap,
          detail:
            "Implemented session lifecycle management — room creation, user join, AI agent connection, real-time transcription display, and graceful session teardown.",
        },
      ],
      intelReport: {
        problem:
          "Tutopia wanted to launch an AI-powered spoken English learning tool where students can practice speaking with an AI agent in real-time. The challenge was achieving low-latency, high-quality audio communication between the browser and the AI voice agent.",
        execution:
          "Integrated LiveKit as the real-time communication layer, handling room creation, participant management, and audio streaming. Built the frontend UI for the AI testing session including real-time audio level indicators, transcription display, and feedback rendering. Ensured smooth session lifecycle from join to completion.",
        aftermath:
          "The AI spoken learning platform is live at ai.tutopia.in, enabling students to practice spoken English with an AI agent in real-time. Achieved ~40% faster join times compared to the previous Chime-based approach, with smooth WebRTC audio quality.",
      },
      accentColor: "var(--green)",
    },
  ],
};
