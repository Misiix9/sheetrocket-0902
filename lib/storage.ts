import { put, del, list } from '@vercel/blob';

/**
 * Service for interacting with Vercel Blob Storage
 */
export class StorageService {
  /**
   * Uploads a file to Vercel Blob
   */
  async uploadFile(path: string, content: string | Buffer, contentType: string) {
    const blob = await put(path, content, {
      access: 'public',
      contentType,
      addRandomSuffix: true, // We'll keep this for uniqueness, but we might want to store the URL
    });

    return blob;
  }

  /**
   * Deletes a file from Vercel Blob
   */
  async deleteFile(url: string) {
    await del(url);
  }

  /**
   * Deletes all files in a "folder" (prefix)
   */
  async deleteFolder(prefix: string) {
    const { blobs } = await list({ prefix });
    if (blobs.length > 0) {
      await del(blobs.map((b) => b.url));
    }
  }

  /**
   * Gets the content of a file from a URL
   */
  async getFileContent(url: string) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }
    return response.text();
  }
}

export const storageService = new StorageService();
