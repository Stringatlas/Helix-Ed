/**
 * What the home hero says: the programs (one cell each), their units (one
 * chromosome each) and topics (three stretches of DNA each), plus the typed
 * headline words and the seasonal button rule.
 *
 * Sources, so the hero never promises something a class doesn't teach:
 * - Courses: the syllabi linked from the course pages (summer 2026; math is
 *   the 2025 precalculus syllabus, the latest one there is).
 * - BioBrawl: the FAQ, workshop schedule and format on biobrawl.helix-ed.org.
 * Update these when a syllabus or the competition format changes.
 */
export interface Unit {
    name: string;
    /** Exactly three: the freed DNA is drawn as three stretches. */
    topics: [string, string, string];
}

export interface Program {
    key: string;
    name: string;
    group: "Summer course" | "BioBrawl";
    col: string;
    /** At most 8 (the shader's per-chromosome arrays are that long). */
    units: Unit[];
}

const u = (name: string, a: string, b: string, c: string): Unit => ({ name, topics: [a, b, c] });

export const PROGRAMS: Program[] = [
    {
        key: "math", name: "Math", group: "Summer course", col: "#ff4d6d",
        units: [
            u("Functions", "Transformations", "Quadratic functions", "Inverse functions"),
            u("Polynomials", "Dividing polynomials", "Real zeros", "Rational functions"),
            u("Exponentials and logs", "Exponential functions", "Laws of logarithms", "Modeling"),
            u("Trigonometry", "Unit circle", "Trig graphs", "Identities"),
            u("Vectors and polar", "Polar coordinates", "Vectors", "Dot product"),
            u("Limits", "From tables", "From graphs", "With algebra"),
        ],
    },
    {
        key: "physics", name: "Physics", group: "Summer course", col: "#f77f00",
        units: [
            u("Kinematics", "Reference frames", "Projectile motion", "Circular motion"),
            u("Dynamics", "Newton's laws", "Free-body diagrams", "Inclined planes"),
            u("Energy", "Work", "Conservation of energy", "Power"),
            u("Momentum", "Impulse", "Collisions", "Conservation of momentum"),
            u("Rotation", "Torque", "Angular momentum", "Rolling"),
            u("Oscillations", "Harmonic motion", "Springs", "Pendulums"),
        ],
    },
    {
        key: "chem", name: "Chemistry", group: "Summer course", col: "#e0a100",
        units: [
            u("Atoms", "Atomic structure", "The periodic table", "Periodic trends"),
            u("Chemical bonding", "Lewis structures", "Ionic and covalent", "VSEPR"),
            u("The mole", "Percent composition", "Limiting reactants", "Molarity"),
            u("Reactions", "Balancing", "Acid-base", "Redox"),
            u("Gas laws", "Kinetic theory", "Ideal gas law", "Gas density"),
            u("Equilibrium", "Reaction equilibrium", "Equilibrium constants", "Le Châtelier's principle"),
        ],
    },
    {
        key: "bio", name: "Biology", group: "Summer course", col: "#3b82f6",
        units: [
            u("Chemistry of life", "Water", "Carbon", "Large molecules"),
            u("Cells", "Membranes", "Cellular respiration", "Photosynthesis"),
            u("Genetics", "Meiosis", "Mendelian genetics", "Gene expression"),
            u("Evolution", "Descent with modification", "Populations", "Origin of species"),
            u("Ecology", "Population ecology", "Community ecology", "Conservation"),
        ],
    },
    {
        key: "econ", name: "Economics", group: "Summer course", col: "#a855f7",
        units: [
            u("Supply and demand", "Equilibrium", "Elasticity", "Surplus"),
            u("Market structures", "Perfect competition", "Monopoly", "Oligopoly"),
            u("Money and banking", "The Federal Reserve", "Loanable funds", "Monetary policy"),
            u("Fiscal policy", "Government spending", "Crowding out", "Automatic stabilizers"),
            u("International trade", "Balance of trade", "Trade restrictions", "Exchange rates"),
        ],
    },
    {
        key: "buzz", name: "Buzzer round", group: "BioBrawl", col: "#22c55e",
        units: [
            u("Cell and molecular", "Organelles", "Metabolism", "Gene expression"),
            u("Genetics and evolution", "Inheritance", "Population genetics", "Phylogeny"),
            u("Ecology", "Ecosystems", "Population dynamics", "Biomes"),
            u("Human biology", "Anatomy and physiology", "Neuroscience", "Immunology"),
            u("Animals", "Classification", "Behavior", "Adaptations"),
            u("Plants", "Structure", "Photosynthesis", "Reproduction"),
        ],
    },
    {
        key: "case", name: "Biotech case", group: "BioBrawl", col: "#14b8a6",
        units: [
            u("The case", "A real biotech", "Same case for every team", "About two weeks"),
            u("The science", "Research papers", "Figures", "Experimental controls"),
            u("The business", "Company finances", "Weighing evidence", "Invest or pass"),
            u("The pitch", "Your recommendation", "Live over Zoom", "Panel of judges"),
            u("Judge Q&A", "Judges' questions", "Use of evidence", "Defend your answer"),
        ],
    },
    {
        key: "div", name: "Divisions", group: "BioBrawl", col: "#0ea5e9",
        units: [
            u("Middle school", "Grades 6–8", "Separate prizes", "All-middle-school teams"),
            u("High school", "Grades 9–12", "Separate prizes", "Mixed teams"),
            u("Your team", "3 to 5 members", "Up to 4 play at once", "Swap at halftime"),
        ],
    },
    {
        key: "work", name: "Workshops", group: "BioBrawl", col: "#6366f1",
        units: [
            u("Business and Buzzer Day", "Judge a biotech deal", "Presentation overview", "Buzzer practice"),
            u("Science and Buzzer Day", "Read a scientific paper", "Getting into research", "Longer practice match"),
        ],
    },
];

/** Words cycled by the typed headline. */
export const WORDS = [
    "engineers", "doctors", "chemists", "inventors", "educators", "physicists", "analysts", "scientists",
    "astronomers", "biologists", "roboticists", "economists", "mathematicians", "programmers", "researchers",
    "innovators", "entrepreneurs", "developers",
];

// Seasonal hero buttons. BioBrawl season runs from the end of summer courses until the last BioBrawl event.
const SUMMER_COURSES_END = "08-31"; // month-day summer courses wrap up  [CONFIRM DATE]
const BIOBRAWL_END = "01-24"; // month-day of the last BioBrawl event (2027 presentations end Jan 24)
export function inBiobrawlSeason(d: Date): boolean {
    const md = ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    return md > SUMMER_COURSES_END || md <= BIOBRAWL_END;
}
