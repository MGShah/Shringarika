"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const sizeVariantSchema = new mongoose_1.Schema({
    sizeLabel: { type: String, required: true },
    measurements: { type: String, default: 'Standard idol fit' },
    priceAdjustment: { type: Number, default: 0 },
    stock: { type: Number, default: 10 },
});
const tryOnAlignmentSchema = new mongoose_1.Schema({
    sizeLabel: { type: String, required: true },
    url: String,
    x: { type: Number, min: 0, max: 100, required: true },
    y: { type: Number, min: 0, max: 100, required: true },
    width: { type: Number, min: 1, max: 100, required: true },
    height: { type: Number, min: 1, max: 100, required: true },
    rotation: { type: Number, min: -180, max: 180, default: 0 },
}, { _id: false });
const tryOnAssetSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    layer: {
        type: String,
        enum: ['poshak', 'necklace', 'earrings', 'mukut', 'morpankh', 'bansuri', 'mala', 'ornament'],
        required: true,
    },
    color: String,
    approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    alignments: { type: [tryOnAlignmentSchema], default: [] },
    reviewedAt: Date,
}, { _id: false });
const productSchema = new mongoose_1.Schema({
    seller: { type: mongoose_1.Schema.Types.ObjectId, ref: 'SellerProfile', required: true },
    sellerUser: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    titleHi: { type: String, default: '' },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    descriptionHi: { type: String, default: '' },
    category: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Category', required: true },
    categorySlug: { type: String, required: true, index: true },
    festivals: [{ type: String, index: true }],
    images: [{ type: String, required: true }],
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0 },
    fabric: { type: String, default: 'Pure Silk & Velvet' },
    material: { type: String, default: 'Zardozi, Kundan & Pearls' },
    craftType: { type: String, default: 'Handcrafted in Vrindavan' },
    color: { type: String, default: 'Royal Maroon & Gold' },
    availableColors: [{ type: String }],
    sizeVariants: [sizeVariantSchema],
    tryOnAsset: { type: tryOnAssetSchema, default: undefined },
    compatibleAccessories: [{ type: mongoose_1.Schema.Types.ObjectId, ref: 'Product' }],
    isHandmade: { type: Boolean, default: true },
    isBestseller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isCompleteSet: { type: Boolean, default: false },
    isWholesale: { type: Boolean, default: false },
    approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved',
        index: true,
    },
    ratingAverage: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
    deliveryDays: { type: Number, default: 4 },
}, { timestamps: true });
productSchema.index({ title: 'text', description: 'text', fabric: 'text', craftType: 'text', color: 'text' });
exports.Product = mongoose_1.default.model('Product', productSchema);
