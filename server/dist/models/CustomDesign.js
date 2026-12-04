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
exports.CustomDesign = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const customDesignSchema = new mongoose_1.Schema({
    user: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: mongoose_1.Schema.Types.ObjectId, ref: 'SellerProfile' },
    title: { type: String, required: true, trim: true },
    krishnaType: { type: String, default: 'Laddu Gopal Ji (Seated)' },
    idolMaterial: { type: String, default: 'Brass / Ashtadhatu' },
    idolSize: { type: String, required: true, default: 'Size 4' },
    customMeasurements: {
        heightInches: Number,
        chestInches: Number,
        waistInches: Number,
        shoulderInches: Number,
    },
    fabric: { type: String, required: true },
    primaryColor: { type: String, required: true },
    secondaryColor: { type: String, default: '#C49A50' },
    ornamentColor: { type: String, default: '#D4A853' },
    pattern: { type: String, required: true },
    embroidery: { type: String, required: true },
    poshakStyle: { type: String, required: true },
    jewelleryOptions: [{ type: String }],
    bansuriStyle: { type: String, default: 'None' },
    pichwaiBackground: { type: String, default: 'None' },
    festivalOccasion: { type: String, default: 'Daily Seva' },
    selectedProducts: [
        {
            product: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Product', required: true },
            sizeLabel: { type: String, required: true },
            quantity: { type: Number, min: 1, default: 1 },
            color: String,
        },
    ],
    referenceImages: [{ type: String }],
    notes: { type: String, default: '' },
    estimatedPrice: { type: Number, required: true, min: 0 },
    status: {
        type: String,
        enum: ['draft', 'saved', 'submitted_to_seller', 'in_progress', 'completed'],
        default: 'saved',
    },
    sellerQuoteNote: String,
}, { timestamps: true });
exports.CustomDesign = mongoose_1.default.model('CustomDesign', customDesignSchema);
