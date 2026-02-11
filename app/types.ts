export interface Student {
    name?: string;
    email?: string;
}

export interface Project {
    id: string;
    department: string;
    title: string;
    shortDescription: string;
    detailedDescription: string;
    techStack: string;
    breakthroughs: string;
    futureScope: string;
    students: Student[];
    links?: {
        github?: string;
        linkedin?: string;
    };
}

export interface DepartmentGroup {
    name: string;
    projects: Project[];
}
