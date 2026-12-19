import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { BlobServiceClient } from '@azure/storage-blob';
import { Request, Response } from 'express';

// multer configuration:
// - memoryStorage() holds the file in RAM as a Buffer (no temp files on disk)
// - fileSize limits uploads to 5MB (5 * 1024 * 1024 bytes)
// - fileFilter rejects anything that isn't a JPEG, PNG, or WebP image
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      // Reject the file — multer will emit this as an error
      cb(new Error('Only jpg, png, and webp images are allowed'));
    }
  },
});

// Where uploaded files are saved when running locally (no cloud storage configured).
// app.ts serves this folder at /uploads so the browser can load the images.
export const LOCAL_UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

// Saves the file to Azure Blob Storage and returns its public URL.
// Used when AZURE_STORAGE_CONNECTION_STRING is set (production on Azure).
async function saveToAzure(blobName: string, file: Express.Multer.File): Promise<string> {
  // Connect to Azure Blob Storage using the connection string from environment variables.
  // The connection string is available in the Azure Portal under Storage Account > Access keys.
  const blobServiceClient = BlobServiceClient.fromConnectionString(
    process.env.AZURE_STORAGE_CONNECTION_STRING!
  );

  // Get the container client — the container should already exist with "Blob (anonymous read)" access
  const containerClient = blobServiceClient.getContainerClient(
    process.env.AZURE_STORAGE_CONTAINER_NAME!
  );
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  // Upload the file buffer directly to Azure.
  // Setting blobContentType ensures browsers receive the correct Content-Type header
  // when loading the image from the CDN URL.
  await blockBlobClient.uploadData(file.buffer, {
    blobHTTPHeaders: { blobContentType: file.mimetype },
  });

  return blockBlobClient.url;
}

// Saves the file to the local uploads/ folder and returns a relative URL.
// Used for local development when no cloud storage is configured.
async function saveToLocalDisk(blobName: string, file: Express.Multer.File): Promise<string> {
  const filePath = path.join(LOCAL_UPLOAD_DIR, blobName);

  // Create the uploads/posts folder the first time a file is uploaded
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, file.buffer);

  // Relative URL — works through the Vite dev proxy (/uploads -> backend)
  return `/uploads/${blobName}`;
}

// POST /api/upload
// Handles the actual upload after multer has parsed the file.
// The file is stored under a random UUID so filenames never collide.
// Storage: Azure Blob if AZURE_STORAGE_CONNECTION_STRING is set, otherwise the local disk.
// Returns { url } — the image URL that can be stored in the database.
export const uploadPhoto = async (req: Request, res: Response) => {
  try {
    // multer puts the parsed file on req.file (single file upload)
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // Determine the file extension from the MIME type.
    // image/jpeg -> jpg (the more common extension)
    // image/png  -> png
    // image/webp -> webp
    const mimeToExt: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const ext = mimeToExt[req.file.mimetype] || req.file.mimetype.split('/')[1];

    // Generate a unique name using a UUID so uploads never overwrite each other.
    // We use the 'posts/' prefix to keep files organized in a (virtual) folder.
    const blobName = `posts/${crypto.randomUUID()}.${ext}`;

    const url = process.env.AZURE_STORAGE_CONNECTION_STRING
      ? await saveToAzure(blobName, req.file)
      : await saveToLocalDisk(blobName, req.file);

    // This URL is what gets stored in the database (e.g., post.photoUrl or user.avatarUrl).
    return res.status(200).json({ url });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({ error: 'Upload failed. Please try again.' });
  }
};
