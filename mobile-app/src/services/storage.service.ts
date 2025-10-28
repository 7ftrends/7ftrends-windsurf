import { supabase } from '../lib/supabase';
import * as FileSystem from 'expo-file-system';

export class StorageService {
  /**
   * Upload image to Cloudflare R2 via Edge Function
   */
  static async uploadImage(uri: string): Promise<string> {
    try {
      // 1. Get file info
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error('File does not exist');
      }

      const filename = uri.split('/').pop() || 'image.jpg';
      const contentType = this.getContentType(filename);

      // 2. Get presigned URL from R2
      const { data, error } = await supabase.functions.invoke('r2-upload', {
        body: {
          filename,
          contentType,
          size: fileInfo.size,
        },
      });

      if (error) throw error;

      // 3. Read file as blob
      const response = await fetch(uri);
      const blob = await response.blob();

      // 4. Upload to R2
      const uploadResponse = await fetch(data.uploadUrl, {
        method: 'PUT',
        body: blob,
        headers: {
          'Content-Type': contentType,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      }

      // 5. Return CDN URL
      return data.cdnUrl;
    } catch (error: any) {
      console.error('Upload error:', error);
      throw new Error(error.message || 'Failed to upload image');
    }
  }

  /**
   * Upload video to Cloudflare R2
   */
  static async uploadVideo(uri: string): Promise<string> {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    const filename = uri.split('/').pop() || 'video.mp4';

    const { data, error } = await supabase.functions.invoke('r2-upload', {
      body: {
        filename,
        contentType: 'video/mp4',
        size: fileInfo.size,
      },
    });

    if (error) throw error;

    const response = await fetch(uri);
    const blob = await response.blob();

    await fetch(data.uploadUrl, {
      method: 'PUT',
      body: blob,
      headers: { 'Content-Type': 'video/mp4' },
    });

    return data.cdnUrl;
  }

  /**
   * Get content type from filename
   */
  private static getContentType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const types: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      mp4: 'video/mp4',
    };
    return types[ext || ''] || 'application/octet-stream';
  }

  /**
   * Validate image before upload
   */
  static async validateImage(uri: string): Promise<boolean> {
    const fileInfo = await FileSystem.getInfoAsync(uri);

    // Check file exists
    if (!fileInfo.exists) {
      throw new Error('File does not exist');
    }

    // Check file size (10MB limit)
    if (fileInfo.size && fileInfo.size > 10 * 1024 * 1024) {
      throw new Error('File too large (max 10MB)');
    }

    // Check file type
    const filename = uri.split('/').pop() || '';
    const ext = filename.split('.').pop()?.toLowerCase();
    const allowedExts = ['jpg', 'jpeg', 'png', 'webp'];

    if (!ext || !allowedExts.includes(ext)) {
      throw new Error('Invalid file type');
    }

    return true;
  }
}
