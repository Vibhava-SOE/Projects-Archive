const { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
require('dotenv').config();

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

async function rebuildMasterList() {
    console.log(`Scanning bucket: ${R2_BUCKET_NAME}...`);
    
    let isTruncated = true;
    let continuationToken;
    const allKeys = [];

    // 1. List all files
    while (isTruncated) {
        const command = new ListObjectsV2Command({
            Bucket: R2_BUCKET_NAME,
            ContinuationToken: continuationToken,
        });

        try {
            const response = await r2Client.send(command);
            if (response.Contents) {
                response.Contents.forEach((c) => allKeys.push(c.Key));
            }
            isTruncated = response.IsTruncated;
            continuationToken = response.NextContinuationToken;
        } catch (err) {
            console.error("Error listing objects:", err);
            break;
        }
    }

    console.log(`Found ${allKeys.length} total files.`);

    const projects = [];

    // 2. Process each file
    for (const key of allKeys) {
        // Skip root files and non-json
        if (!key.includes('/') || !key.endsWith('.json')) continue;

        const parts = key.split('/');
        const directory = parts[0]; // e.g., 'mech', 'cs'
        const filename = parts[1];

        // Specific exclusion if needed, but user said use directories as division
        if (directory === 'logos' || directory === 'images') continue;

        console.log(`Processing ${key} (Dept: ${directory})...`);

        try {
            const response = await r2Client.send(new GetObjectCommand({
                Bucket: R2_BUCKET_NAME,
                Key: key
            }));
            
            const str = await response.Body.transformToString();
            const projectData = JSON.parse(str);

            // FORCE update department based on directory
            // Map directory names to display names if needed
            let displayDept = directory.toUpperCase();
            if (directory === 'cs') displayDept = 'CS';
            if (directory === 'it') displayDept = 'IT';
            if (directory === 'mech') displayDept = 'MECH';
            if (directory === 'ec') displayDept = 'EC';
            if (directory === 'civil') displayDept = 'CIVIL';
            if (directory === 'eee') displayDept = 'EEE';
            if (directory === 'safety') displayDept = 'SAFETY';

            projectData.department = displayDept;
            
            // Ensure ID exists
            if (!projectData.id) projectData.id = filename.replace('.json', '');

            projects.push(projectData);

        } catch (err) {
            console.error(`Failed to read/parse ${key}:`, err.message);
        }
    }

    console.log(`Rebuilt master list with ${projects.length} projects.`);

    // 3. Save locally for inspection
    fs.writeFileSync('rebuilt-projects.json', JSON.stringify(projects, null, 2));
    console.log('Saved to rebuilt-projects.json');

    // 4. Upload to R2
    try {
        await r2Client.send(new PutObjectCommand({
            Bucket: R2_BUCKET_NAME,
            Key: 'projects.json',
            Body: JSON.stringify(projects, null, 2),
            ContentType: 'application/json',
        }));
        console.log('Successfully uploaded updated projects.json to R2.');
    } catch (err) {
        console.error('Failed to upload master list:', err);
    }
}

rebuildMasterList();
