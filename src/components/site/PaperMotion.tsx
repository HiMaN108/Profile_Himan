"use client";

import { MotionConfig } from "framer-motion";

/** Paper mode is deliberately still: turn off framer-motion movement site-wide. */
export default function PaperMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="always">{children}</MotionConfig>;
}
