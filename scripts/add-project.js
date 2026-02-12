
const fs = require('fs');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

// Configuration
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;

const r2Client = new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
});

function parseProjectDetails(content) {
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    const project = {
        id: 'manual-' + Date.now().toString(),
        title: '',
        department: 'General',
        shortDescription: '',
        detailedDescription: '',
        techStack: '',
        breakthroughs: '',
        futureScope: '',
        students: []
    };

    let currentSection = 'meta';

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lowerLine = line.toLowerCase();

        // Headers
        if (lowerLine.startsWith('title:')) {
            project.title = line.substring(6).trim();
            currentSection = 'shortDescription'; // Default next section
            continue;
        } else if (lowerLine.startsWith('department:')) {
            project.department = line.substring(11).trim();
            continue;
        } else if (lowerLine.includes('detailed description')) {
            currentSection = 'detailedDescription';
            continue;
        } else if (lowerLine.includes('tech stack')) {
            currentSection = 'techStack';
            continue;
        } else if (lowerLine.includes('breakthroughs')) {
            currentSection = 'breakthroughs';
            continue;
        } else if (lowerLine.includes('future scope')) {
            currentSection = 'futureScope';
            continue;
        } else if (lowerLine.includes('student details')) {
            currentSection = 'students';
            continue;
        }

        // Content
        if (currentSection === 'shortDescription' && !line.includes(':')) {
            if (!project.shortDescription) project.shortDescription = line;
            else if (project.shortDescription.length < 250) project.shortDescription += ' ' + line;
        } else if (currentSection === 'students') {
            // Check for Links in the student section (or at end of file)
            if (lowerLine.includes('github') || lowerLine.includes('git repository')) {
                const urlMatch = line.match(/(https?:\/\/[^\s]+)/g);
                if (urlMatch) {
                    if (!project.links) project.links = {};
                    project.links.github = urlMatch[0];
                }
            } else if (lowerLine.includes('linkedin')) {
                const urlMatch = line.match(/(https?:\/\/[^\s]+)/g);
                if (urlMatch) {
                    if (!project.links) project.links = {};
                    project.links.linkedin = urlMatch[0];
                }
            } else {
                // Normal student parsing
                const emailMatch = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
                if (emailMatch) {
                    const email = emailMatch[0];
                    let name = line.replace(email, '')
                        .replace(/email[\s:]*/gi, '')
                        .replace(/name[\s:]*/gi, '')
                        .replace(/[—\-,]+/g, ' ')
                        .trim();

                    project.students.push({
                        name: name,
                        email: email
                    });
                } else if (line.length > 2) {
                    let name = line.replace(/name[\s:]*/gi, '').replace(/[—\-,]+/g, ' ').trim();
                    project.students.push({ name: name });
                }
            }
        } else if (currentSection !== 'meta' && currentSection !== 'shortDescription' && currentSection !== 'students') {
            project[currentSection] += (project[currentSection] ? '\n' : '') + line;
        }
    }

    // Clean up initial shortDescription logic:
    // If parsing didn't find specific section breaks for 'shortDescription', use first para of detailedDescription if needed.
    if (!project.shortDescription && project.detailedDescription) {
        project.shortDescription = project.detailedDescription.split('\n')[0].substring(0, 200) + '...';
    }

    return project;
}

async function getExistingProjects() {
    try {
        const command = new GetObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: 'projects.json',
        });
        const response = await r2Client.send(command);
        const str = await response.Body.transformToString();
        return JSON.parse(str);
    } catch (err) {
        if (err.name === 'NoSuchKey') return [];
        console.error('Error fetching existing projects:', err.message);
        return [];
    }
}

async function main() {
    const inputFile = process.argv[2] || './project_input.txt';
    if (!fs.existsSync(inputFile)) {
        console.error(`${inputFile} not found!`);
        return;
    }

    const content = fs.readFileSync(inputFile, 'utf-8');
    console.log('Parsing input file...');

    let newProject;
    
    // Helper to sanitize JSON (remove trailing commas)
    const sanitizeJson = (str) => {
        return str.replace(/,(\s*[}\]])/g, '$1');
    };

    try {
        const cleanedContent = sanitizeJson(content);
        const jsonData = JSON.parse(cleanedContent);
        console.log('Detected JSON input. Mapping to Project schema...');
        newProject = {
            id: 'manual-' + Date.now().toString(),
            title: jsonData.team_name || jsonData.title || 'Untitled',
            department: jsonData.domain || jsonData.department || 'General',
            shortDescription: jsonData.about?.overview || jsonData.shortDescription || '',
            detailedDescription: '',
            techStack: '',
            breakthroughs: '',
            futureScope: '',
            students: [],
            links: {}
        };

        // Map 'About' to Detailed Description
        if (jsonData.about) {
            newProject.detailedDescription = [
                jsonData.about.mission ? `Mission: ${jsonData.about.mission}` : '',
                jsonData.about.philosophy ? `Philosophy: ${jsonData.about.philosophy}` : '',
                jsonData.about.values ? `Values:\n- ${jsonData.about.values.join('\n- ')}` : ''
            ].filter(Boolean).join('\n\n');
        } else if (jsonData.detailedDescription) {
            newProject.detailedDescription = jsonData.detailedDescription;
        }

        // Map Engineering Workflow to Tech Stack
        if (jsonData.engineering_workflow) {
            const t = jsonData.engineering_workflow.tools_and_technologies || {};
            const phases = jsonData.engineering_workflow.phases ? `Phases: ${jsonData.engineering_workflow.phases.join(', ')}` : '';
            const tools = [
                t.cad_tools ? `CAD: ${t.cad_tools.join(', ')}` : '',
                t.simulation_tools ? `Simulation: ${t.simulation_tools.join(', ')}` : '',
                t.materials_used ? `Materials: ${t.materials_used.join(', ')}` : '',
                t.manufacturing_methods ? `Manufacturing: ${t.manufacturing_methods.join(', ')}` : ''
            ].filter(Boolean).join('\n');
            newProject.techStack = [phases, tools].filter(Boolean).join('\n\n');
        } else if (jsonData.techStack) {
            newProject.techStack = jsonData.techStack;
        }

        // Map Achievements to Breakthroughs
        if (jsonData.achievements && Array.isArray(jsonData.achievements)) {
            newProject.breakthroughs = jsonData.achievements.map(a => `${a.competition}: ${a.result} (${a.category})`).join('\n');
        } else if (jsonData.breakthroughs) {
            newProject.breakthroughs = jsonData.breakthroughs;
        }

        // Map Future Vision to Future Scope
        if (jsonData.future_vision) {
            newProject.futureScope = [
                jsonData.future_vision.target_event ? `Target: ${jsonData.future_vision.target_event}` : '',
                jsonData.future_vision.goals ? `Goals:\n- ${jsonData.future_vision.goals.join('\n- ')}` : ''
            ].filter(Boolean).join('\n\n');
        } else if (jsonData.futureScope) {
            newProject.futureScope = jsonData.futureScope;
        }

        // Map Team Composition to Students
        if (jsonData.team_composition) {
            const lead = jsonData.team_composition.leadership || {};
            if (lead.team_captain) newProject.students.push({ name: `${lead.team_captain} (Captain)` });
            if (lead.team_manager) newProject.students.push({ name: `${lead.team_manager} (Manager)` });

            if (jsonData.team_composition.core_members && Array.isArray(jsonData.team_composition.core_members)) {
                jsonData.team_composition.core_members.forEach(m => newProject.students.push({ name: m }));
            }
        } else if (jsonData.students) {
            newProject.students = jsonData.students;
        }

    } catch (e) {
        // Not JSON, assume Text Format
        newProject = parseProjectDetails(content);
    }

    if (!newProject.title) {
        console.error('Error: Could not extract Project Title. Please ensure "Title: Your Project Name" is in the input file.');
        return;
    }


    console.log(`Parsed Project: "${newProject.title}" (${newProject.department})`);

    // Helper to map department to directory
    // Helper to map department to directory
    const getDeptDir = (dept) => {
        // --- MANUAL OVERRIDE ---
        // Change null to 'mech', 'cs', 'ec' etc. to force all uploads to that folder.
        const FORCE_DEPT = 'mech';

        if (FORCE_DEPT) return FORCE_DEPT;

        const d = dept.toLowerCase();

        // 1. Check Specifics First (to avoid partial matches like 'mech' containing 'ec')
        if (d.includes('mechanical') || d.includes('mech')) return 'mech';
        if (d.includes('civil')) return 'civil';
        if (d.includes('electrical') || d.includes('eee')) return 'eee';
        if (d.includes('safety') || d.includes('fire')) return 'safety';

        // 2. Electronics (contains "ec") - Check AFTER Mechanical
        if (d.includes('electronics') || d.includes('ec') || d.includes('ece')) return 'ec';

        // 3. CS / IT
        if (d.includes('computer') || d.includes('cse') || (d.includes('cs') && !d.includes('electronics'))) return 'cs';
        if (d.includes('information') || d.includes('it')) return 'it';

        return 'general';
    };

    const dir = getDeptDir(newProject.department);

    // 1. Upload Individual File
    const safeTitle = newProject.title.replace(/[^a-zA-Z0-9 -]/g, '').trim();
    const individualKey = `${dir}/${safeTitle}.json`;

    console.log(`Uploading individual project file to: ${individualKey}...`);
    try {
        await r2Client.send(new PutObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: individualKey,
            Body: JSON.stringify(newProject, null, 2),
            ContentType: 'application/json',
        }));
    } catch (err) {
        console.error(`Failed to upload ${individualKey}:`, err.message);
    }

    // 2. Update Master List (projects.json) for the Website
    console.log('Fetching master list (projects.json) from R2...');
    const existingProjects = await getExistingProjects();

    // Check for duplicates (by title)
    const existingIndex = existingProjects.findIndex(p => p.title.toLowerCase() === newProject.title.toLowerCase());

    if (existingIndex !== -1) {
        console.log('Updating project in master list...');
        // Preserve ID if updating
        newProject.id = existingProjects[existingIndex].id;
        existingProjects[existingIndex] = newProject;
    } else {
        console.log('Adding to master list...');
        existingProjects.push(newProject);
    }

    // Upload Master List
    console.log(`Uploading master list with ${existingProjects.length} projects...`);
    try {
        await r2Client.send(new PutObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: 'projects.json',
            Body: JSON.stringify(existingProjects, null, 2),
            ContentType: 'application/json',
        }));
        console.log('Success! Project added/updated.');
    } catch (err) {
        console.error('Master list upload failed:', err);
    }
}

main().catch(console.error);
