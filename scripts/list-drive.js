
const { google } = require('googleapis');
require('dotenv').config();

const SERVICE_ACCOUNT_FILE = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account.json';
const DRIVE_FOLDER_ID = process.env.DRIVE_ROOT_FOLDER_ID;

const auth = new google.auth.GoogleAuth({
    keyFile: SERVICE_ACCOUNT_FILE,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
});

const drive = google.drive({ version: 'v3', auth });

async function listFiles() {
    try {
        const res = await drive.files.list({
            q: `'${DRIVE_FOLDER_ID}' in parents and trashed = false`,
            fields: 'files(id, name, mimeType)',
        });

        console.log('Files in Folder:');
        res.data.files.forEach(f => {
            console.log(`[${f.mimeType}] ${f.name} (ID: ${f.id})`);
        });
    } catch (error) {
        console.error('Error:', error.message);
    }
}

listFiles();
