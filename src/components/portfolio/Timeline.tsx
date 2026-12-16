import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { labels, type TimelineEntry } from "@/data/portfolio";

// three.js only runs in the browser: keep it out of the server render.
const PcbViewer = lazy(() => import("./PcbViewer"));

function ViewerFrame({ entry }: { entry: TimelineEntry }) {
  if (!entry.pcb) return null;
  const placeholder = (
    <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
      {labels.viewer.loading}
    </div>
  );
  return (
    <figure className="mt-5 overflow-hidden rounded-lg border border-border bg-card">
      <div className="bg-grid aspect-[16/10] w-full">
        <ClientOnly fallback={placeholder}>
          <Suspense fallback={placeholder}>
            <PcbViewer
              label={`3D view of ${entry.title}`}
              model={entry.pcb.model}
              parts={entry.pcb.parts}
            />
          </Suspense>
        </ClientOnly>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border px-4 py-3">
        <span className="font-mono text-xs text-muted-foreground">{entry.pcb.caption}</span>
        <dl className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs">
          {entry.pcb.specs.map((spec) => (
            <div key={spec.label} className="flex gap-1.5">
              <dt className="text-muted-foreground">{spec.label}</dt>
              <dd className="text-foreground">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </figcaption>
    </figure>
  );
}

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol>
      {entries.map((entry, index) => {
        const isLast = index === entries.length - 1;
        return (
          <li key={entry.id} className="relative pb-12 pl-9 last:pb-0 sm:pl-12">
            {/* Trace */}
            {!isLast && (
              <span aria-hidden className="absolute top-5 bottom-0 left-[7px] w-px bg-trace" />
            )}
            {/* Via */}
            <span
              aria-hidden
              className="absolute top-[3px] left-0 size-[15px] rounded-full border-[4px] border-copper bg-background"
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
              <span className="text-foreground">{entry.period}</span>
              <span aria-hidden>/</span>
              <span className="tracking-wider uppercase">
                {entry.pcb ? labels.kinds.pcb : labels.kinds[entry.kind]}
              </span>
              {entry.sample && (
                <span className="rounded border border-dashed border-border px-1.5 py-0.5">
                  {labels.sampleTag}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-lg font-medium text-foreground">
              {entry.title}
              {entry.place && (
                <span className="font-normal text-muted-foreground"> · {entry.place}</span>
              )}
            </h3>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{entry.summary}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {entry.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
            <ViewerFrame entry={entry} />
          </li>
        );
      })}
    </ol>
  );
}
