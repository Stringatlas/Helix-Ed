// types from sanityio schemas
export type Role = {
    _id: string;
    title: string;
    sortOrder?: number;
    showOnBiobrawl?: boolean;
};
export type BiobrawlRole = Role;

export type Instructor = {
    name: string;
    school?: string;
    schoolShort?: string;
    subjects?: Array<string>;
    role?: string;
    officer?: string;
    additionalRole?: string;
    bio?: string;
    imageUrl: string;
    image?: { alt: string };
    sortOrder?: number;
    orgs?: string[] | null;
    achievements?: Array<string>;
    teamGroups?: Array<string>;
    roles?: Array<Role>;
    biobrawlRoles?: Array<BiobrawlRole>;
    pastMember?: boolean;
};

export type Course = {
    title: string;
    season: string;
    subject: string;
    slug: { current: string, _type: "slug" };
    description: string;
    registrationForm: string;
    syllabus: string;
    studentDescription: string;
    tuition: number;
    posterUrl: string;
    dates: string;
    dateRange?: string;
    classTime?: string;
    content: string;
    registrationOpen: boolean;
    instructors: Array<String>;
    refundPolicy: string;
    classFormat: string;
    gradeLevel?: string;
    classCount?: number;
    meetingDays?: string;
    level?: string;
    summary?: string;
    prerequisites?: string;
};

export type UICopy = {
    featuredSubjects: string[];
    enrollNote?: string;
};
