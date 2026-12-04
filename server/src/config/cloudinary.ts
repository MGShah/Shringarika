import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env';

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  });
}

export async function uploadImageAsset(
  filePath: string,
  filename: string,
  folder = 'shringarika'
): Promise<{ url: string; publicId?: string; storage: 'cloudinary' | 'local' }> {
  if (isCloudinaryConfigured) {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'image',
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      storage: 'cloudinary',
    };
  }

  return {
    url: `/uploads/${filename}`,
    storage: 'local',
  };
}

