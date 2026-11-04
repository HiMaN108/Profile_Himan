"use client";

import { projectsUsing, skillGroups } from "@/lib/profile";
import { filterProjectsBy } from "./Projects";

export default function Skills() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {skillGroups.map((group, i) => (
        <div key={group.title} className={`comic-card p-5 ${i % 2 ? "rotate-[0.5deg]" : "-rotate-[0.5deg]"}`}>
          <h3 className="font-display inline-block -rotate-1 bg-[var(--yellow)] text-[var(--on-yellow)] px-2 text-2xl">{group.title}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.skills.map((skill) => {
              const used = projectsUsing(skill).length;
              return (
                <li key={skill}>
                  <button
                    type="button"
                    onClick={() => filterProjectsBy(skill)}
                    title={used ? `Used in ${used} project${used > 1 ? "s" : ""} — click to see` : "Click to see projects"}
                    className="comic-btn comic-btn-sm group !min-h-8 !rounded-full hover:!bg-[var(--yellow)] text-[var(--on-yellow)]"
                  >
                    {skill}
                    {used > 0 && (
                      <span className="grid size-5 place-items-center rounded-full bg-[var(--ink)] text-[0.7rem] text-[#fff] group-hover:bg-[var(--valorant-red)]">
                        {used}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
