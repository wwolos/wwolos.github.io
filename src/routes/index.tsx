import { createFileRoute } from "@tanstack/react-router";

import { Timeline } from "@/components/portfolio/Timeline";
import { labels, profile, timeline } from "@/data/portfolio";

const TITLE = `${profile.name} — ${profile.role}`;
const DESCRIPTION = labels.site.description;

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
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
  component: Index,
});

function SectionLabel({ index, children }: { index: string; children: string }) {
  return (
    <h2 className="flex items-center gap-3 font-mono text-xs tracking-widest text-muted-foreground uppercase">
      <span className="text-primary">{index}</span>
      <span>{children}</span>
      <span aria-hidden className="h-px flex-1 bg-border" />
    </h2>
  );
}

// A few board-style traces: the only decoration on the page.
function TraceOrnament() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 200"
      fill="none"
      className="pointer-events-none absolute top-10 right-0 hidden w-80 text-trace md:block"
    >
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M320 30 H210 L180 60 H96" />
        <path d="M320 54 H226 L196 84 H140" />
        <path d="M320 78 H242 L188 132 H60" />
        <path d="M320 102 H258 L214 146 V180" />
      </g>
      <g className="fill-background stroke-copper" strokeWidth="3">
        <circle cx="90" cy="60" r="5" />
        <circle cx="134" cy="84" r="5" />
        <circle cx="54" cy="132" r="5" />
        <circle cx="214" cy="186" r="5" />
      </g>
    </svg>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-4xl items-center justify-between gap-6 px-6 py-6">
        <span className="font-mono text-sm">{profile.name}</span>
        <nav className="flex gap-5 font-mono text-xs text-muted-foreground">
          <a href="#about" className="transition-colors hover:text-foreground">
            {labels.nav.about}
          </a>
          <a href="#timeline" className="transition-colors hover:text-foreground">
            {labels.nav.timeline}
          </a>
          <a href="#contact" className="transition-colors hover:text-foreground">
            {labels.nav.contact}
          </a>
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-6">
        <section className="relative pt-16 pb-24 sm:pt-24">
          <TraceOrnament />
          <p className="font-mono text-xs tracking-widest text-primary uppercase">{profile.role}</p>
          <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-6xl">{profile.name}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{profile.intro}</p>
        </section>

        <section id="about" className="scroll-mt-8 pb-24">
          <SectionLabel index="01">{labels.sections.about}</SectionLabel>
          <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="space-y-4 leading-relaxed text-muted-foreground">
              {profile.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <dl className="divide-y divide-border border-y border-border text-sm">
              {profile.facts.map((fact) => (
                <div key={fact.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 py-3">
                  <dt className="font-mono text-xs text-muted-foreground">{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="timeline" className="scroll-mt-8 pb-24">
          <SectionLabel index="02">{labels.sections.timeline}</SectionLabel>
          <div className="mt-10">
            <Timeline entries={timeline} />
          </div>
        </section>

        <section id="contact" className="scroll-mt-8 pb-24">
          <SectionLabel index="03">{labels.sections.contact}</SectionLabel>
          <dl className="mt-8 grid gap-6 sm:grid-cols-3">
            {profile.contact.map((item) => (
              <div key={item.label} className="min-w-0">
                <dt className="font-mono text-xs text-muted-foreground">{item.label}</dt>
                <dd className="mt-1 truncate">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-6 font-mono text-xs text-muted-foreground">
          {profile.name}
        </div>
      </footer>
    </div>
  );
}
