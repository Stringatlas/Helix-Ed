// Tile tint (bg) and icon color per lowercased subject, as in the design.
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
    return subjectTints[(subject ?? "").toLowerCase().trim()] ?? neutralTint;
}
