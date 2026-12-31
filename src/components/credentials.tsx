import { AppWindow, Award, GraduationCap, Languages } from "lucide-react";

import { Section } from "@/components/portfolio-sections";
import { Reveal } from "@/components/reveal";
import type { CvContent } from "@/lib/cv-content";

const CARD = "h-full rounded-3xl border border-border bg-card p-7 sm:p-8";
const LABEL =
  "flex items-center gap-2.5 font-mono text-[11px] tracking-[0.18em] text-primary uppercase";
const CHIP = "rounded-full border border-border bg-secondary px-3.5 py-1.5 text-sm text-foreground";

export function Credentials({ content }: { content: CvContent }) {
  const { education, certificates, languages, software } = content;
  return (
    <Section
      id="education"
      index="05"
      eyebrow="Education"
      title={
        <>
          Education &amp; <em className="text-gold-gradient">certificates.</em>
        </>
      }
    >
      <ul className="grid gap-5 md:grid-cols-3">
        {education.map((item, i) => (
          <li key={item.title}>
            <Reveal delay={i * 90} className="h-full">
              <div className={`${CARD} transition-colors duration-500 hover:border-primary/40`}>
                <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                  <GraduationCap className="size-5" />
                </span>
                <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                  {item.period}
                </p>
                <h3 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-muted-foreground">{item.org}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Reveal className="h-full">
          <div className={CARD}>
            <p className={LABEL}>
              <Award className="size-4" />
              Certificates
            </p>
            <ul className="mt-4">
              {certificates.map((item) => (
                <li
                  key={item.title}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-border py-3.5 last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-foreground">{item.title}</p>
                    {item.org && <p className="text-sm text-muted-foreground">{item.org}</p>}
                  </div>
                  <span className="font-mono text-xs tracking-wider text-primary">{item.year}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={120} className="h-full">
          <div className={CARD}>
            <p className={LABEL}>
              <Languages className="size-4" />
              Languages
            </p>
            <ul className="mt-4">
              {languages.map((item) => (
                <li
                  key={item.name}
                  className="flex items-baseline justify-between gap-4 border-b border-border py-3.5"
                >
                  <span className="font-display text-2xl">{item.name}</span>
                  <span className="text-sm text-muted-foreground">{item.level}</span>
                </li>
              ))}
            </ul>
            <p className={`${LABEL} mt-8`}>
              <AppWindow className="size-4" />
              Software
            </p>
            <p className="mt-4 font-display text-2xl">{software.name}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {software.items.map((item) => (
                <li key={item} className={CHIP}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
