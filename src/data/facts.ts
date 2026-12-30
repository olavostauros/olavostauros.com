import { links, site } from "./site.ts";

export type Fact = {
  value: string;
  label: string;
  source: string;
  checked: string;
};

// Use public evidence only. Change a date only after rechecking the source.
export const facts = {
  jobStart: {
    value: "outubro de 2026",
    label: "Início na Jotha Prime",
    source: site.linkedin,
    checked: "2026-12-30",
  },
  senior: {
    value: "Senior G5",
    label: "Sistema integrado",
    source: site.linkedin,
    checked: "2026-12-30",
  },
  hackBrasil: {
    value: "2026",
    label: "Finalista do Hack Brasil",
    source: links.hackBrasil,
    checked: "2026-12-30",
  },
  papiroQuestions: {
    value: "300 mil",
    label: "questões catalogadas",
    source: `${links.papiro}acervo/ — 308,742 unfiltered entries, including repeats across roles`,
    checked: "2026-12-30",
  },
  usherCities: {
    value: "32",
    label: "cidades",
    source: "https://api.eventolivre.com/v1/cities — distinct city slugs",
    checked: "2026-12-30",
  },
  kklMergedPrs: {
    value: "55",
    label: "PRs meus incorporados",
    source: links.contributions,
    checked: "2026-12-30",
  },
  kklRepos: {
    value: "9",
    label: "repositórios",
    source: `${links.contributions} — distinct repositories over all pages`,
    checked: "2026-12-30",
  },
  agentOpenPrs: {
    value: "17",
    label: "PRs abertos pelo meu agente",
    source: links.agentPRs,
    checked: "2026-12-30",
  },
} satisfies Record<string, Fact>;

// All entries above are used on the portfolio. A single footer date must
// describe the oldest check, even when just one source is refreshed.
export function lastChecked(records: Fact[] = Object.values(facts)): string {
  return records.map(({ checked }) => checked).sort()[0];
}

const MAX_AGE_DAYS = 7;

export function assertFresh(records: Record<string, Fact> = facts, now = new Date()): void {
  const today = Date.parse(now.toISOString().slice(0, 10));
  const invalid = Object.entries(records).filter(([, fact]) => {
    const checked = Date.parse(fact.checked);
    if (!Number.isFinite(checked) || new Date(checked).toISOString().slice(0, 10) !== fact.checked) {
      return true;
    }
    const age = (today - checked) / 86_400_000;
    return !fact.source.trim() || age < 0 || age > MAX_AGE_DAYS;
  });
  if (!invalid.length) return;

  const keys = invalid.map(([key]) => key).join(", ");
  const message = `Recheck facts without a source or outside the ${MAX_AGE_DAYS}-day window: ${keys}.`;
  if (import.meta.env?.DEV) console.warn(message);
  else throw new Error(message);
}
