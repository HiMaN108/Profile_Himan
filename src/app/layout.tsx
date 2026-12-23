import type { Metadata } from "next";
import { Bangers, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { themeBootScript } from "@/lib/themes";

const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const comic = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-comic", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://profile-himan.vercel.app"),
  title: {
    default: "Himanshu Maurya — Software Developer",
    template: "%s | Himanshu",
  },
  description:
    "Himanshu Maurya — software developer who builds in any stack, from real-time classrooms and payments to voice AI. Top 500 Finalist at India Runs on Voice 2026. Read the portfolio, or explore a 3D island and battle the crab king.",
  openGraph: {
    title: "Himanshu Maurya — Software Developer",
    description: "Read the portfolio, or play a 3D island adventure.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${comic.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the visitor's saved color theme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
