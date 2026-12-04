"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const upload_1 = require("../middleware/upload");
const cloudinary_1 = require("../config/cloudinary");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// POST /api/upload
router.post('/', auth_1.authenticate, upload_1.upload.single('image'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No image file provided' });
        }
        const folder = req.body.assetType === 'try-on' ? 'shringarika/try-on-assets' : 'shringarika';
        const result = await (0, cloudinary_1.uploadImageAsset)(req.file.path, req.file.filename, folder);
        res.status(201).json(result);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
