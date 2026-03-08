import { Injectable, BadRequestException } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.COLUD_NAME, // Corrected the typo from COLUD_NAME
      api_key: process.env.API_KEY,
      api_secret: process.env.API_SECRET,
    });
  }

  public async destroyImage(publicId: string): Promise<{ result: string }> {
    if (!publicId) {
      throw new BadRequestException('Public ID is required to delete an image');
    }

    return new Promise((resolve, reject) => {
      cloudinary.uploader.destroy(publicId, (error, result) => {
        if (error) {
          return reject(new Error('Image deletion failed: ' + error.message));
        }
        resolve(result);
      });
    });
  }

  async deleteFile(publicId: string) {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'video', 
    });
    console.log(`Deleted from Cloudinary: ${publicId}`);
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new BadRequestException('Failed to delete file from Cloudinary');
  }
}


  public async uploadPosterImage(
    file: Express.Multer.File,
  ): Promise<UploadApiResponse> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Invalid file or file buffer is missing');
    }
    console.log('File:', file);

    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        { folder: 'courses' },
        (error, result) => {
          if (error) {
            return reject(new Error('Image upload failed: ' + error.message));
          }
          resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(upload);
    });
  }


  public async uploadVideo(
    files: Express.Multer.File[], // ✅ should be an array
    type: 'video' = 'video',      // ✅ default to 'video' for clarity
  ): Promise<UploadApiResponse[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    const uploadPromises = files.map((file) => {
      if (!file.buffer) {
        throw new BadRequestException(`File buffer is missing for ${file.originalname}`);
      }

      console.log(`Uploading ${type}:`, file.originalname);

      return new Promise<UploadApiResponse>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'video_url',
            resource_type: type,
          },
          (error, result) => {
            if (error) {
              reject(new BadRequestException(`Upload failed: ${error.message}`));
            } else if (!result) {
              reject(new BadRequestException('Upload failed: no result from Cloudinary'));
            } else {
              resolve(result);
            }
          },
        );

        // ✅ stream the file buffer to Cloudinary
        Readable.from(file.buffer).pipe(uploadStream);
      });
    });

    return await Promise.all(uploadPromises);
  }
}

