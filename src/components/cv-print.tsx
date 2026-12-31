import type { ReactNode } from "react";

import type { CvContent } from "@/lib/cv-content";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-[7mm]">
      <h2 className="border-b border-border pb-[1.5mm] font-mono text-[7.5pt] tracking-[0.2em] text-primary uppercase">
        {title}
      </h2>
      <div className="mt-[3.5mm]">{children}</div>
    </section>
  );
}

/** Paper version of the CV. Hidden on screen; the only thing shown when printing. */
export function CvPrint({ content }: { content: CvContent }) {
  return (
    <div
      data-testid="cv-print"
      className="hidden bg-background font-sans text-[9.5pt] leading-[1.5] text-foreground print:block"
    >
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-[8mm] border-b border-foreground pb-[5mm]">
        <div className="flex items-end gap-[6mm]">
          {content.photoUrl && (
            <img
              src={content.photoUrl}
              alt={`Portrait of ${content.name}`}
              width={320}
              height={320}
              className="size-[27mm] shrink-0 rounded-full object-cover"
            />
          )}
          <div className="min-w-0">
            <h1 className="font-display text-[34pt] leading-none">{content.name}</h1>
            <p className="mt-[2mm] font-display text-[15pt] leading-tight text-primary italic">
              {content.headline}
            </p>
            <p className="mt-[2mm] text-muted-foreground">
              {content.role}, {content.area}
            </p>
          </div>
        </div>
        <ul className="text-right text-[8.5pt] text-muted-foreground">
          <li className="text-foreground">{content.email}</li>
        </ul>
      </header>

      <Block title="Summary">
        {content.summary.map((paragraph) => (
          <p key={paragraph} className="mb-[2mm] last:mb-0">
            {paragraph}
          </p>
        ))}
      </Block>

      <Block title="Experience">
        {content.experience.map((item) => (
          <div
            key={item.role}
            className="cv-block mb-[4mm] grid grid-cols-[34mm_minmax(0,1fr)] gap-[4mm] last:mb-0"
          >
            <p className="font-mono text-[7.5pt] tracking-wider text-muted-foreground uppercase">
              {item.period}
            </p>
            <div>
              <h3 className="text-[10.5pt] font-semibold">{item.role}</h3>
              {item.org && <p className="text-muted-foreground">{item.org}</p>}
              <p className="mt-[1mm]">{item.points.join(" · ")}</p>
            </div>
          </div>
        ))}
      </Block>

      <Block title="Projects">
        <div className="grid grid-cols-2 gap-x-[8mm] gap-y-[3.5mm]">
          {content.projects.map((project) => (
            <div key={project.title} className="cv-block">
              <h3 className="text-[10.5pt] font-semibold">{project.title}</h3>
              <p className="font-mono text-[7pt] tracking-wider text-muted-foreground uppercase">
                {project.kind} · {project.status}
              </p>
              <p className="mt-[0.8mm]">{project.description}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Education">
        {content.education.map((item) => (
          <div
            key={item.title}
            className="cv-block mb-[2mm] grid grid-cols-[34mm_minmax(0,1fr)] gap-[4mm] last:mb-0"
          >
            <p className="font-mono text-[7.5pt] tracking-wider text-muted-foreground uppercase">
              {item.period}
            </p>
            <p>
              <span className="font-semibold">{item.title}</span>
              <span className="text-muted-foreground"> — {item.org}</span>
            </p>
          </div>
        ))}
      </Block>

      <Block title="Certificates">
        <ul className="grid grid-cols-2 gap-x-[8mm] gap-y-[1.5mm]">
          {content.certificates.map((item) => (
            <li key={item.title} className="cv-block">
              {item.title}
              <span className="text-muted-foreground">
                {item.org ? ` — ${item.org}` : ""} ({item.year})
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Languages and software">
        <div className="grid grid-cols-2 gap-x-[8mm]">
          <p className="cv-block">
            <span className="font-semibold">Languages: </span>
            {content.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
          </p>
          <p className="cv-block">
            <span className="font-semibold">Software: </span>
            {content.software.name} ({content.software.items.join(", ")})
          </p>
        </div>
      </Block>

      <Block title="Skills">
        <div className="grid grid-cols-2 gap-x-[8mm] gap-y-[3mm]">
          {content.skills.map((skill) => (
            <div key={skill.title} className="cv-block">
              <h3 className="font-semibold">{skill.title}</h3>
              <p className="text-muted-foreground">{skill.items.join(" · ")}</p>
            </div>
          ))}
        </div>
      </Block>
    </div>
  );
}
