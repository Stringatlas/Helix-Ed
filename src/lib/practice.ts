// Retired 2024 and 2025 questions only, each checked against the live bank.
// Never add 2026 or upcoming questions (docs/seo-plan.md).
import questions from "$lib/data/practice-questions.json";

export type Part = { q: string; choices?: { letter: string; text: string }[]; a: string; accept?: string[]; why: string };
export type Question = { category: string; year: number; tossup: Part; bonus?: Part };

const all = questions as Question[];

export const topics = [...new Set(all.map((q) => q.category))].map((name) => ({
    name,
    id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
    items: all.filter((q) => q.category === name),
}));
