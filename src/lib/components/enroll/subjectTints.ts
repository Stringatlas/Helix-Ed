// Tile tint (bg) and icon color per lowercased subject, shared by the enroll cards.
export const subjectTints: Record<string, { bg: string; fg: string }> = {
    math: { bg: "#eaf3e6", fg: "#007a00" },
    physics: { bg: "#eff6ff", fg: "#1d4ed8" },
    chemistry: { bg: "#fff7ed", fg: "#c2410c" },
    biology: { bg: "#fdf4ff", fg: "#a21caf" },
    economics: { bg: "#eef2ff", fg: "#4338ca" },
    "computer science": { bg: "#f0fdfa", fg: "#0f766e" },
};
export const neutralTint = { bg: "#eaf3e6", fg: "#007a00" };

export function tintFor(subject: string | undefined) {
    return subjectTints[subjectKey(subject)] ?? neutralTint;
}

// Case-insensitive grouping key for a subject ("Chemistry" and "chemistry" share one key).
export function subjectKey(subject: string | undefined | null): string {
    return (subject ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

// Display label with each word capitalized, e.g. "computer science" -> "Computer Science".
export function subjectLabel(subject: string | undefined | null): string {
    return subjectKey(subject)
        .split(" ")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

// Four-digit year in a season string such as "Summer 2026"; undefined when absent.
export function seasonYear(season: string | undefined | null): number | undefined {
    const m = (season ?? "").match(/\b(\d{4})\b/);
    return m ? Number(m[1]) : undefined;
}
