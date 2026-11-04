export const sections = [
  { id: "home" },
  { id: "about" },
  { id: "experience" },
  { id: "projects" },
  { id: "skills" },
  { id: "freelance" },
  { id: "achievements" },
  { id: "offclock" },
  { id: "contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];
