import { Fragment } from "react";

interface FormattedSummaryProps {
  text: string;
  asList?: boolean;
}

function renderInline(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={`${keyPrefix}-${i}`} className="font-semibold text-ink">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>
    )
  );
}

// Models don't always follow formatting instructions — strip stray markdown
// headers/bullets so raw "#"/"-" characters never leak into the UI.
function clean(line: string): string {
  return line
    .replace(/^#{1,6}\s*/, "")
    .replace(/^[-*•]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();
}

export function FormattedSummary({ text, asList = false }: FormattedSummaryProps) {
  const lines = text
    .split("\n")
    .map(clean)
    .filter((line) => line.length > 0);

  if (lines.length === 0) return null;

  if (asList) {
    return (
      <ul className="space-y-2.5">
        {lines.map((line, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span>{renderInline(line, String(i))}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-3">
      {lines.map((line, i) => (
        <p key={i} className="text-sm leading-relaxed text-ink">
          {renderInline(line, String(i))}
        </p>
      ))}
    </div>
  );
}
