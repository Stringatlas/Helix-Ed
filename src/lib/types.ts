// types from sanityio schemas
export type BiobrawlRole = {
    _id: string;
    title: string;
    sortOrder?: number;
};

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
    achievements?: Array<string>;
    teamGroups?: Array<string>;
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
