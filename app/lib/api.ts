import { Project, DepartmentGroup } from '@/app/types';

const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

export async function fetchProjects(): Promise<DepartmentGroup[]> {
    if (!R2_PUBLIC_URL) {
        console.warn('R2_PUBLIC_URL is not defined');
        return [];
    }

    try {
        const res = await fetch(`${R2_PUBLIC_URL}/projects.json`, {
            next: { revalidate: 3600 }
        });

        if (!res.ok) {
            console.error('Failed to fetch projects:', res.statusText);
            return [];
        }

        const projects: Project[] = await res.json();

        // Group by Department
        const groups: Record<string, Project[]> = {};
        projects.forEach(p => {
            const dept = p.department || 'General';
            if (!groups[dept]) groups[dept] = [];
            groups[dept].push(p);
        });

        return Object.entries(groups).map(([name, projects]) => ({ name, projects }));
    } catch (error) {
        console.error('Error fetching projects:', error);
        return [];
    }
}
