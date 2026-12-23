"use client";

import { copy } from "@/lib/copy";
import { projectsUsing, skillGroups } from "@/lib/profile";
import { filterProjectsBy } from "./Projects";

export default function Skills() {
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, i) => (
          <div key={group.title} className={`comic-card p-5 ${i % 2 ? "rotate-[0.5deg]" : "-rotate-[0.5deg]"} ${
              // An odd one out on the last row fills it instead of leaving a gap.
              i === skillGroups.length - 1 ? "sm:last:odd:col-span-2 lg:last:odd:col-span-1 lg:last:[&:nth-child(3n+1)]:col-span-3" : ""
            }`}>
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
                      className="comic-btn comic-btn-sm group !min-h-8 !rounded-full hover:!bg-[var(--yellow)] hover:text-[var(--on-yellow)]"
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

      <div className="comic-card mt-10 p-5 sm:p-8">
        <h3 className="font-display text-3xl">🤖 {copy.aiWorkflow.title}</h3>
        <p className="mt-2 max-w-3xl leading-relaxed">{copy.aiWorkflow.intro}</p>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {copy.aiWorkflow.steps.map((step, i) => (
            <li key={step.title} className="rounded-lg border-[2.5px] border-[var(--ink)] bg-[var(--tint-1)] p-4 shadow-[3px_3px_0_var(--ink)]">
              <p className="font-display text-2xl">
                {i + 1}. {step.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
