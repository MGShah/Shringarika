"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = connectDatabase;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./env");
async function connectDatabase() {
    mongoose_1.default.set('strictQuery', true);
    try {
        await mongoose_1.default.connect(env_1.env.mongodbUri, { serverSelectionTimeoutMS: 5000 });
        console.log(`Connected to MongoDB at ${mongoose_1.default.connection.host}/${mongoose_1.default.connection.name}`);
    }
    catch (err) {
        console.error('MongoDB connection failed:', err);
        throw err;
    }
}
