"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageAsset = uploadImageAsset;
const cloudinary_1 = require("cloudinary");
const env_1 = require("./env");
if (env_1.isCloudinaryConfigured) {
    cloudinary_1.v2.config({
        cloud_name: env_1.env.cloudinaryCloudName,
        api_key: env_1.env.cloudinaryApiKey,
        api_secret: env_1.env.cloudinaryApiSecret,
    });
}
async function uploadImageAsset(filePath, filename, folder = 'shringarika') {
    if (env_1.isCloudinaryConfigured) {
        const result = await cloudinary_1.v2.uploader.upload(filePath, {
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
