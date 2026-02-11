
const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

// Configuration
const SERVICE_ACCOUNT_FILE = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json';
const DRIVE_ROOT_FOLDER_ID = process.env.DRIVE_ROOT_FOLDER_ID;
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;

// Initialize Google Auth
const auth = new google.auth.GoogleAuth({
  keyFile: SERVICE_ACCOUNT_FILE,
  scopes: [
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/documents.readonly',
    'https://www.googleapis.com/auth/spreadsheets.readonly'
  ],
});

const drive = google.drive({ version: 'v3', auth });
const docs = google.docs({ version: 'v1', auth });
const sheets = google.sheets({ version: 'v4', auth });
const SPREADSHEET_ID = process.env.STUDENT_DATA_SPREADSHEET_ID;

// Initialize R2 Client
const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

/**
 * Extracts text from a Google Doc structure.
 */
function extractTextFromDoc(docContent) {
  let text = '';
  if (docContent.body && docContent.body.content) {
    docContent.body.content.forEach((element) => {
      if (element.paragraph && element.paragraph.elements) {
        element.paragraph.elements.forEach((el) => {
          if (el.textRun && el.textRun.content) {
            text += el.textRun.content;
          }
        });
      }
    });
  }
  return text;
}

/**
 * Parses the raw text to extract specific project details.
 */
function parseProjectDetails(title, content) {
  const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const project = {
    title: title,
    shortDescription: '',
    detailedDescription: '',
    techStack: '',
    breakthroughs: '',
    futureScope: '',
    students: []
  };

  let currentSection = 'shortDescription';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lowerLine = line.toLowerCase();

    if (lowerLine.includes('detailed description') || lowerLine.includes('project about') || lowerLine.includes('problem it solves')) {
      currentSection = 'detailedDescription';
      continue;
    } else if (lowerLine.includes('tech stack') || lowerLine.includes('hardware and software')) {
      currentSection = 'techStack';
      continue;
    } else if (lowerLine.includes('breakthroughs') || lowerLine.includes('what was achieved')) {
      currentSection = 'breakthroughs';
      continue;
    } else if (lowerLine.includes('future scope')) {
      currentSection = 'futureScope';
      continue;
    } else if (lowerLine.includes('student details') || lowerLine.includes('name and mail')) {
      currentSection = 'students';
      continue;
    }

    if (currentSection === 'shortDescription') {
      if (!project.shortDescription) project.shortDescription = line;
      else if (project.shortDescription.length < 200) project.shortDescription += ' ' + line;
    } else if (currentSection === 'students') {
      // Check for Links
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
        const emailMatch = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
        if (emailMatch) {
          const email = emailMatch[0];
          let name = line.replace(email, '').replace(/email[\s:]*/gi, '').replace(/name[\s:]*/gi, '').replace(/[—\-,]+/g, ' ').trim();
          project.students.push({
            name: name,
            email: email
          });
        } else {
          let name = line.replace(/name[\s:]*/gi, '').replace(/[—\-,]+/g, ' ').trim();
          if (name.length > 2) project.students.push({ name: name });
        }
      }
    } else {
      project[currentSection] += (project[currentSection] ? '\n' : '') + line;
    }
  }

  return project;
}

async function fetchStudentData() {
  if (!SPREADSHEET_ID) {
    console.warn('No STUDENT_DATA_SPREADSHEET_ID provided. Skipping student data sync.');
    return {};
  }

  const studentMap = {};

  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Sheet1!A2:C',
    });

    const rows = res.data.values;
    if (rows && rows.length) {
      rows.forEach((row) => {
        const projectTitle = row[0]?.trim();
        const studentName = row[1]?.trim();
        const studentEmail = row[2]?.trim();

        if (projectTitle && studentName) {
          if (!studentMap[projectTitle]) studentMap[projectTitle] = [];
          studentMap[projectTitle].push({ name: studentName, email: studentEmail });
        }
      });
    }
    console.log(`Loaded student data for ${Object.keys(studentMap).length} projects.`);
  } catch (error) {
    console.error('Error fetching student data (Check Spreadsheet ID and Permissions):', error.message);
  }
  return studentMap;
}

async function listFiles(folderId) {
  let files = [];
  try {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType)',
    });
    files = res.data.files;
  } catch (error) {
    console.error('Error listing files:', error.message);
  }
  return files;
}

const mammoth = require('mammoth');

// ... (existing helper functions)

async function getDocxText(fileId) {
  try {
    const res = await drive.files.get({
      fileId: fileId,
      alt: 'media',
    }, { responseType: 'arraybuffer' });

    // Convert Buffer to Text
    const result = await mammoth.extractRawText({ buffer: Buffer.from(res.data) });
    return result.value;
  } catch (error) {
    console.error(`Error reading .docx ${fileId}:`, error.message);
    return '';
  }
}

async function processFolder(folderId, departmentName) {
  const items = await listFiles(folderId);
  const projects = [];

  for (const item of items) {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      const subProjects = await processFolder(item.id, item.name);
      projects.push(...subProjects);
    } else if (item.mimeType === 'application/vnd.google-apps.document') {
      console.log(`Processing Google Doc: ${item.name}`);
      try {
        const doc = await docs.documents.get({ documentId: item.id });
        const text = extractTextFromDoc(doc.data);
        const projectData = parseProjectDetails(item.name, text);
        projectData.department = departmentName || 'General';
        projectData.id = item.id;
        projects.push(projectData);
      } catch (e) {
        console.error(`Failed to process Google Doc ${item.name}:`, e.message);
      }
    } else if (item.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      console.log(`Processing Word Doc: ${item.name}`);
      try {
        const text = await getDocxText(item.id);
        const projectData = parseProjectDetails(item.name, text);
        projectData.department = departmentName || 'General';
        projectData.id = item.id;
        projects.push(projectData);
      } catch (e) {
        console.error(`Failed to process Word Doc ${item.name}:`, e.message);
      }
    }
  }
  return projects;
}

async function main() {
  if (!DRIVE_ROOT_FOLDER_ID) {
    console.error('Please set DRIVE_ROOT_FOLDER_ID in .env');
    return;
  }

  console.log('Starting sync...');

  const studentDataMap = await fetchStudentData();
  const rootItems = await listFiles(DRIVE_ROOT_FOLDER_ID);
  let allProjects = [];

  for (const item of rootItems) {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      console.log(`Found Department Folder: ${item.name}`);
      const deptProjects = await processFolder(item.id, item.name);
      allProjects.push(...deptProjects);
    } else if (item.mimeType === 'application/vnd.google-apps.document') {
      console.log(`Found Project Doc (Google) in Root: ${item.name}`);
      const doc = await docs.documents.get({ documentId: item.id });
      const text = extractTextFromDoc(doc.data);
      const projectData = parseProjectDetails(item.name, text);
      projectData.department = 'General';
      projectData.id = item.id;
      allProjects.push(projectData);
    } else if (item.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      console.log(`Found Project Doc (Word) in Root: ${item.name}`);
      const text = await getDocxText(item.id);
      const projectData = parseProjectDetails(item.name, text);
      projectData.department = 'General';
      projectData.id = item.id;
      allProjects.push(projectData);
    }
  }

  allProjects.forEach(project => {
    const students = studentDataMap[project.title];
    if (students) {
      console.log(`Merging ${students.length} students into project: ${project.title}`);
      const existingEmails = new Set(project.students.map(s => s.email).filter(Boolean));
      students.forEach(s => {
        if (!s.email || !existingEmails.has(s.email)) {
          project.students.push(s);
        }
      });
    }
  });

  console.log(`Extracted ${allProjects.length} projects.`);

  const jsonData = JSON.stringify(allProjects, null, 2);
  const key = 'projects.json';

  try {
    await r2Client.send(new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: jsonData,
      ContentType: 'application/json',
    }));
    console.log(`Successfully uploaded ${key} to R2 bucket ${R2_BUCKET_NAME}`);
  } catch (err) {
    console.error('Error uploading to R2:', err);
  }
}

main().catch(console.error);
