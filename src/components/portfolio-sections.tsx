import {
  Bot,
  Briefcase,
  Clapperboard,
  ClipboardCheck,
  GraduationCap,
  Newspaper,
  Settings2,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Reveal } from "@/components/reveal";
import type { CvContent } from "@/lib/cv-content";
import { cn } from "@/lib/utils";

const PROJECT_ICONS: LucideIcon[] = [ClipboardCheck, GraduationCap, Clapperboard, Newspaper, Users];
const SKILL_ICONS: LucideIcon[] = [Bot, Settings2, Clapperboard, Workflow];

/** Icons follow the position of an item, so edited or added items always have one. */
function iconAt(icons: LucideIcon[], index: number): LucideIcon {
  return icons[index % icons.length] ?? Briefcase;
}

export function Section({
  id,
  index,
  eyebrow,
  title,
  children,
  className,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-16 border-t border-border", className)}>
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-primary uppercase">
            <span>{index}</span>
            <span aria-hidden className="h-px w-10 bg-primary/50" />
            <span>{eyebrow}</span>
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] tracking-tight">
            {title}
          </h2>
        </Reveal>
        <div className="mt-12 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}

export function Projects({ projects }: { projects: CvContent["projects"] }) {
  return (
    <Section
      id="projects"
      index="02"
      eyebrow="Projects"
      title={
        <>
          Selected <em className="text-gold-gradient">work.</em>
        </>
      }
    >
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {projects.map((project, i) => {
          const Icon = iconAt(PROJECT_ICONS, i);
          return (
            <li
              key={project.title}
              className={cn(
                i < 2 ? "lg:col-span-3" : "lg:col-span-2",
                i === projects.length - 1 && "md:col-span-2 lg:col-span-2",
              )}
            >
              <Reveal delay={(i % 3) * 90} className="h-full">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-gold sm:p-8">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-primary/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <div className="relative flex items-start justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-display text-5xl leading-none text-foreground/10 italic transition-colors group-hover:text-primary/40">
                      0{i + 1}
                    </span>
                  </div>
                  <p className="relative mt-8 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                    {project.kind}
                  </p>
                  <h3 className="relative mt-2 font-display text-3xl leading-tight sm:text-4xl">
                    {project.title}
                  </h3>
                  <p className="relative mt-4 flex-1 leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="relative mt-7 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="relative mt-6 flex items-center gap-2 border-t border-border pt-5 text-sm font-medium text-primary">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
                      <span className="relative inline-flex size-2 rounded-full bg-primary" />
                    </span>
                    {project.status}
                  </p>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function Skills({ skills }: { skills: CvContent["skills"] }) {
  return (
    <Section
      id="skills"
      index="03"
      eyebrow="Skills"
      title={
        <>
          What I <em className="text-gold-gradient">bring.</em>
        </>
      }
    >
      <ul className="grid gap-5 md:grid-cols-2">
        {skills.map((skill, i) => {
          const Icon = iconAt(SKILL_ICONS, i);
          return (
            <li key={skill.title}>
              <Reveal delay={(i % 2) * 100} className="h-full">
                <div className="h-full rounded-3xl border border-border bg-card p-7 transition-colors duration-500 hover:border-primary/40 sm:p-8">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="font-display text-2xl leading-tight sm:text-3xl">
                      {skill.title}
                    </h3>
                  </div>
                  <p className="mt-4 text-muted-foreground">{skill.note}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {skill.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-border bg-secondary px-3.5 py-1.5 text-sm text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function Experience({ items }: { items: CvContent["experience"] }) {
  return (
    <Section
      id="experience"
      index="04"
      eyebrow="Experience"
      title={
        <>
          Where I've <em className="text-gold-gradient">worked.</em>
        </>
      }
    >
      <ol className="relative ml-3 border-l border-border sm:ml-4">
        {items.map((item, i) => (
          <li key={item.role} className="relative pb-8 pl-8 last:pb-0 sm:pl-12">
            <span
              aria-hidden
              className="absolute top-1.5 -left-[7px] size-3.5 rounded-full border-2 border-primary bg-background shadow-gold"
            />
            <Reveal delay={(i % 2) * 120}>
              <div className="grid gap-6 rounded-3xl border border-border bg-card p-7 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
                <div className="min-w-0">
                  <p className="inline-flex rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-primary uppercase">
                    {item.period}
                  </p>
                  <h3 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">
                    {item.role}
                  </h3>
                  <p className="mt-3 flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="size-4 shrink-0 text-primary" />
                    {item.org}
                  </p>
                </div>
                <ul className="space-y-3 lg:border-l lg:border-border lg:pl-10">
                  {item.points.map((point) => (
                    <li key={point} className="flex gap-3 text-foreground/90">
                      <span aria-hidden className="mt-2.5 h-px w-4 shrink-0 bg-primary" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
