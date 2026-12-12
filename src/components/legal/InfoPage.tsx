import type { ReactNode } from "react";
import { Card } from "../ui/Card";

export type InfoSection = {
  heading: string;
  paragraphs: readonly string[];
};

export function InfoPage({
  title,
  draft = false,
  draftLabel,
  draftNote,
  intro,
  sections,
  children,
}: {
  title: string;
  draft?: boolean;
  draftLabel?: string;
  draftNote?: string;
  intro?: string;
  sections: readonly InfoSection[];
  children?: ReactNode;
}) {
  return (
    <article className="space-y-4 pt-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-ink">{title}</h1>
        {draft ? (
          <p className="inline-flex rounded-full border border-brand px-3 py-1 text-sm font-semibold text-brand">
            {draftLabel ?? "DRAFT"}
          </p>
        ) : null}
        {draftNote ? <p className="text-sm leading-relaxed text-muted">{draftNote}</p> : null}
        {intro ? <p className="text-base leading-relaxed text-muted">{intro}</p> : null}
      </header>

      {sections.map((section) => (
        <Card key={section.heading}>
          <h2 className="text-lg font-semibold text-ink">{section.heading}</h2>
          <div className="mt-2 space-y-3">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        </Card>
      ))}
      {children}
    </article>
  );
}
