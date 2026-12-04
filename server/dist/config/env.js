"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRazorpayConfigured = exports.isCloudinaryConfigured = exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(process.cwd(), '.env') });
exports.env = {
    port: parseInt(process.env.PORT || '5000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shringarika',
    jwtSecret: process.env.JWT_SECRET || 'shringarika_vrindavan_dev_secret_key_2026_sacred',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
};
exports.isCloudinaryConfigured = Boolean(exports.env.cloudinaryCloudName && exports.env.cloudinaryApiKey && exports.env.cloudinaryApiSecret);
exports.isRazorpayConfigured = Boolean(exports.env.razorpayKeyId && exports.env.razorpayKeySecret);
