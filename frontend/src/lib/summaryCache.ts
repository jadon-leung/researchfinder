import { summarizePaper, type SummaryType } from "./llm";

interface SummaryArgs {
  arxivId: string;
  title: string;
  abstract: string;
  type: SummaryType;
  detail?: boolean;
}

const cache = new Map<string, Promise<string>>();

export function getSummary({
  arxivId,
  title,
  abstract,
  type,
  detail,
}: SummaryArgs): Promise<string> {
  const key = `${arxivId}:${type}${detail ? ":detail" : ""}`;
  let promise = cache.get(key);

  if (!promise) {
    promise = summarizePaper({ title, abstract, type, detail });
    cache.set(key, promise);
    promise.catch(() => cache.delete(key));
  }

  return promise;
}

export function prefetchSummaries(args: Omit<SummaryArgs, "type">): void {
  const types: SummaryType[] = [
    "tldr",
    "problem",
    "method",
    "key_results",
    "why_it_matters",
  ];
  types.forEach((type) => {
    getSummary({ ...args, type }).catch(() => {});
  });
}
