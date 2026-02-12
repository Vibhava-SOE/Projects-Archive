const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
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

async function listAllObjects() {
    console.log(`Listing projects in bucket: ${R2_BUCKET_NAME}`);
    
    let isTruncated = true;
    let continuationToken;
    const allKeys = [];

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

    console.log(`Found ${allKeys.length} files.`);
    
    // Group by directory
    const structure = {};
    allKeys.forEach(key => {
        const parts = key.split('/');
        if (parts.length > 1) {
            const dir = parts[0];
            if (!structure[dir]) structure[dir] = [];
            structure[dir].push(parts.slice(1).join('/'));
        } else {
            if (!structure['ROOT']) structure['ROOT'] = [];
            structure['ROOT'].push(key);
        }
    });

    console.log(JSON.stringify(structure, null, 2));
}

listAllObjects();
