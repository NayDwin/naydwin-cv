import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  Mail,
  Menu,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Credentials } from "@/components/credentials";
import { CvPrint } from "@/components/cv-print";
import { DownloadCvButton } from "@/components/download-cv-button";
import { ProfilePhoto } from "@/components/profile-photo";
import { Experience, Projects, Section, Skills } from "@/components/portfolio-sections";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_CONTENT, type CvContent } from "@/lib/cv-content";
import { cvContentQueryOptions } from "@/lib/cv-query";

const TITLE = "Naung — Operations & Finance Professional | AI-Assisted Product Builder";
const DESCRIPTION =
  "Naung builds web apps with AI that people actually use. Senior Associate in Product Operations / Program Management.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cvContentQueryOptions()),
  component: Index,
  // If the stored content cannot be loaded, show the built-in content instead.
  errorComponent: FallbackPage,
  notFoundComponent: FallbackPage,
});

const NAV = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#contact", label: "Contact" },
];

const STEPS = ["Idea", "Build", "QC", "Ship"];
const HIGHLIGHT = "idea, build, QC, ship.";

function Index() {
  const { data: content } = useSuspenseQuery(cvContentQueryOptions());
  return <Page content={content} />;
}

function FallbackPage() {
  return <Page content={DEFAULT_CONTENT} />;
}

function Page({ content }: { content: CvContent }) {
  return (
    <>
      <div className="relative min-h-screen overflow-x-clip bg-background text-foreground print:hidden">
        <Header name={content.name} />
        <main>
          <Hero content={content} />
          <About content={content} />
          <Projects projects={content.projects} />
          <Skills skills={content.skills} />
          <Experience items={content.experience} />
          <Credentials content={content} />
          <Contact email={content.email} />
        </main>
        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-display text-lg text-foreground italic">{content.name}</span>
              <span className="mx-2 text-primary">·</span>
              {content.headline}
            </p>
            <p className="font-mono text-xs tracking-wider uppercase">Portfolio &amp; CV</p>
          </div>
        </footer>
      </div>
      <CvPrint content={content} />
    </>
  );
}

function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-2.5" aria-label={`${name} — back to top`}>
          <span className="grid size-8 place-items-center rounded-lg border border-primary/40 bg-primary/10 font-display text-xl leading-none text-primary italic">
            {name.charAt(0)}
          </span>
          <span className="text-sm font-semibold tracking-wide">{name}</span>
        </a>
        <nav className="hidden items-center gap-5 md:flex xl:gap-8" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <DownloadCvButton className="h-9 px-4 text-sm" />
          <Button asChild size="sm" className="h-9 rounded-full px-5">
            <a href="#contact">Get in touch</a>
          </Button>
        </div>
        <DownloadCvButton className="hidden h-9 px-4 text-sm md:inline-flex lg:hidden" />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-10 place-items-center rounded-lg border border-border text-foreground md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav
          className="border-t border-border bg-background/95 px-6 py-4 md:hidden"
          aria-label="Sections"
        >
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-border py-3.5 font-display text-2xl last:border-b-0"
            >
              {item.label}
              <ArrowUpRight className="size-4 text-primary" />
            </a>
          ))}
          <DownloadCvButton className="mt-4 h-12 w-full text-base" />
        </nav>
      )}
    </header>
  );
}

function Hero({ content }: { content: CvContent }) {
  return (
    <section id="top" className="relative pt-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[42rem] rounded-full bg-primary/15 blur-[140px]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-10 lg:py-28">
        <div className="min-w-0">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
              <Sparkles className="size-3.5 text-primary" />
              Portfolio
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-8 font-display text-[clamp(5rem,19vw,12.5rem)] leading-[0.82] tracking-tight">
              {content.name}
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 font-display text-[clamp(1.9rem,5vw,3.25rem)] leading-tight text-gold-gradient italic">
              {content.headline}
            </p>
          </Reveal>
          <Reveal delay={240}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {content.intro}
            </p>
          </Reveal>
          <Reveal delay={320}>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                asChild
                size="lg"
                className="h-13 rounded-full px-8 text-base shadow-gold transition-transform hover:-translate-y-0.5"
              >
                <a href="#projects">
                  View Projects
                  <ArrowDown className="size-4" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-13 rounded-full border-border bg-transparent px-8 text-base hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
              >
                <a href="#contact">
                  Contact
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
              <DownloadCvButton className="h-13 px-8 text-base hover:bg-primary/10" />
            </div>
          </Reveal>
        </div>

        <Reveal delay={200} className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-none">
          <div className="relative animate-float-slow">
            <div aria-hidden className="absolute -inset-3 rounded-full border border-primary/25" />
            <ProfilePhoto
              name={content.name}
              photoUrl={content.photoUrl}
              priority
              className="shadow-gold"
            />
            <div className="absolute -bottom-2 left-0 rounded-2xl border border-border bg-background/90 px-4 py-3 shadow-gold backdrop-blur sm:-left-4">
              <p className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
                Currently
              </p>
              <p className="mt-1 text-sm font-medium">{content.currently}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** A summary paragraph; the build steps phrase is picked out when the text has it. */
function SummaryParagraph({ text }: { text: string }) {
  const at = text.indexOf(HIGHLIGHT);
  if (at < 0) return <p>{text}</p>;
  return (
    <p>
      {text.slice(0, at)}
      <span className="text-foreground">{HIGHLIGHT}</span>
      {text.slice(at + HIGHLIGHT.length)}
    </p>
  );
}

function About({ content }: { content: CvContent }) {
  const facts = [
    { label: "Role", value: content.role },
    { label: "Area", value: content.area },
    ...content.facts,
  ];
  return (
    <Section
      id="about"
      index="01"
      eyebrow="About"
      title={
        <>
          A vibe coder who ships things <em className="text-gold-gradient">people use.</em>
        </>
      }
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <Reveal className="space-y-6 text-lg leading-relaxed text-muted-foreground">
          {content.summary.map((paragraph) => (
            <SummaryParagraph key={paragraph} text={paragraph} />
          ))}
          <ol className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
            {STEPS.map((step, i) => (
              <li
                key={step}
                className="rounded-2xl border border-border bg-card px-4 py-4 transition-colors hover:border-primary/50"
              >
                <span className="font-mono text-[11px] tracking-widest text-primary">0{i + 1}</span>
                <p className="mt-2 font-display text-2xl text-foreground">{step}</p>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={120}>
          <dl className="rounded-3xl border border-border bg-card p-2">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="grid gap-1 border-b border-border px-5 py-5 last:border-b-0 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4"
              >
                <dt className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase sm:pt-1">
                  {fact.label}
                </dt>
                <dd className="text-base font-medium text-foreground">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  );
}


function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  event.currentTarget.reset();
  toast.success("Message sent", {
    description: "Thanks for reaching out — I'll get back to you soon.",
  });
}

function Contact({ email }: { email: string }) {
  return (
    <Section
      id="contact"
      index="06"
      eyebrow="Contact"
      title={
        <>
          Let's build something <em className="text-gold-gradient">together.</em>
        </>
      }
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <Reveal>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Have a project, an idea, or a question? Send a message and I'll get back to you.
          </p>
          <ul className="mt-8 space-y-3">
            <li>
              <a
                href={`mailto:${email}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/50 hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-primary" />
                <span className="truncate text-sm">{email}</span>
                <ArrowUpRight className="size-4 shrink-0 text-primary" />
              </a>
            </li>
          </ul>
        </Reveal>
        <Reveal delay={120}>
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-border bg-card p-7 sm:p-9"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  className="h-12 rounded-xl bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="h-12 rounded-xl bg-background"
                />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                placeholder="What is this about?"
                className="h-12 rounded-xl bg-background"
              />
            </div>
            <div className="mt-5 space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                name="message"
                required
                rows={6}
                placeholder="Tell me a little about what you have in mind…"
                className="resize-none rounded-xl bg-background"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="mt-7 h-13 w-full rounded-full text-base shadow-gold transition-transform hover:-translate-y-0.5 sm:w-auto sm:px-10"
            >
              Send message
              <Send className="size-4" />
            </Button>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
