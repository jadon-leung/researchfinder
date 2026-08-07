"use client";

import { useEffect, useState } from "react";
import { hasApiKey, type DetailType, type SummaryType } from "@/lib/llm";
import { getSummary } from "@/lib/summaryCache";
import { FormattedSummary } from "./FormattedSummary";
import { SummaryDetailModal } from "./SummaryDetailModal";

interface SummaryPanelProps {
  arxivId: string;
  title: string;
  abstract: string;
  onNeedApiKey?: () => void;
}

const TLDR: SummaryType = "tldr";

const GRID_SECTIONS: { type: DetailType; label: string }[] = [
  { type: "problem", label: "Problem" },
  { type: "method", label: "Method" },
  { type: "key_results", label: "Key Results" },
  { type: "why_it_matters", label: "Why It Matters" },
];

const ALL_SECTIONS: SummaryType[] = [TLDR, ...GRID_SECTIONS.map((s) => s.type)];

interface SectionState {
  text: string | null;
  loading: boolean;
  error: string | null;
}

function emptySections(loading: boolean): Record<SummaryType, SectionState> {
  return {
    tldr: { text: null, loading, error: null },
    problem: { text: null, loading, error: null },
    method: { text: null, loading, error: null },
    key_results: { text: null, loading, error: null },
    why_it_matters: { text: null, loading, error: null },
  };
}

function SectionBox({
  label,
  state,
  onClick,
}: {
  label: string;
  state: SectionState;
  onClick?: () => void;
}) {
  const body = (
    <>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="font-mono text-xs font-medium uppercase tracking-wide text-ink-2">
          {label}
        </p>
        {onClick && state.text && !state.loading && (
          <span className="shrink-0 font-mono text-[0.65rem] text-ink-3">expand ↗</span>
        )}
      </div>

      {state.loading && (
        <div className="space-y-2">
          <div className="skeleton-line w-full" />
          <div className="skeleton-line w-[92%]" />
          <div className="skeleton-line w-3/5" />
        </div>
      )}

      {state.error && <p className="text-sm text-accent">{state.error}</p>}

      {state.text && <FormattedSummary text={state.text} />}
    </>
  );

  if (!onClick) {
    return <div className="rounded-[4px] border-2 border-ink bg-paper-card p-5">{body}</div>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!state.text}
      className="card-lift w-full rounded-[4px] border-2 border-ink bg-paper-card p-5 text-left shadow-[3px_3px_0_0_rgb(32_26_16)] transition-shadow hover:shadow-[5px_5px_0_0_rgb(32_26_16)] disabled:cursor-default disabled:hover:shadow-[3px_3px_0_0_rgb(32_26_16)]"
    >
      {body}
    </button>
  );
}

export function SummaryPanel({ arxivId, title, abstract, onNeedApiKey }: SummaryPanelProps) {
  const hasKey = hasApiKey();
  const [sections, setSections] = useState(() => emptySections(hasKey));
  const [expanded, setExpanded] = useState<DetailType | null>(null);

  useEffect(() => {
    if (!hasKey) {
      setSections(emptySections(false));
      return;
    }

    let cancelled = false;
    setSections(emptySections(true));
    setExpanded(null);

    ALL_SECTIONS.forEach((type) => {
      getSummary({ arxivId, title, abstract, type })
        .then((text) => {
          if (cancelled) return;
          setSections((prev) => ({ ...prev, [type]: { text, loading: false, error: null } }));
        })
        .catch((e) => {
          if (cancelled) return;
          setSections((prev) => ({
            ...prev,
            [type]: {
              text: null,
              loading: false,
              error: e instanceof Error ? e.message : "Failed to generate",
            },
          }));
        });
    });

    return () => {
      cancelled = true;
    };
  }, [arxivId, title, abstract, hasKey]);

  const expandedLabel = GRID_SECTIONS.find((s) => s.type === expanded)?.label ?? "";

  return (
    <div className="mt-8 border-t-2 border-dashed border-line pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink">AI Summary</h2>
        {!hasKey && (
          <button
            onClick={onNeedApiKey}
            className="font-mono text-xs font-medium uppercase tracking-wide text-accent underline decoration-2 underline-offset-4 hover:text-accent-hover"
          >
            Add API Key
          </button>
        )}
      </div>

      {!hasKey ? (
        <div className="rounded-[4px] border-2 border-dashed border-line-strong p-6 text-center">
          <p className="font-mono text-xs text-ink-3">
            Add your API key to enable AI summaries
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <SectionBox label="TL;DR" state={sections.tldr} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {GRID_SECTIONS.map(({ type, label }) => (
              <SectionBox
                key={type}
                label={label}
                state={sections[type]}
                onClick={() => setExpanded(type)}
              />
            ))}
          </div>

          <p className="font-mono text-[0.65rem] uppercase tracking-wide text-ink-3">
            Generated by AI · may contain inaccuracies · click a box for more detail
          </p>
        </div>
      )}

      {expanded && (
        <SummaryDetailModal
          arxivId={arxivId}
          title={title}
          abstract={abstract}
          type={expanded}
          label={expandedLabel}
          onClose={() => setExpanded(null)}
        />
      )}
    </div>
  );
}
