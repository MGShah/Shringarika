"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const path_1 = __importDefault(require("path"));
const env_1 = require("./config/env");
const db_1 = require("./config/db");
const errorHandler_1 = require("./middleware/errorHandler");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const catalogRoutes_1 = __importDefault(require("./routes/catalogRoutes"));
const productRoutes_1 = __importDefault(require("./routes/productRoutes"));
const cartRoutes_1 = __importDefault(require("./routes/cartRoutes"));
const orderRoutes_1 = __importDefault(require("./routes/orderRoutes"));
const customDesignRoutes_1 = __importDefault(require("./routes/customDesignRoutes"));
const sellerRoutes_1 = __importDefault(require("./routes/sellerRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const reviewRoutes_1 = __importDefault(require("./routes/reviewRoutes"));
const uploadRoutes_1 = __importDefault(require("./routes/uploadRoutes"));
const seedData_1 = require("./seed/seedData");
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((0, cors_1.default)({
    origin: [env_1.env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, morgan_1.default)('dev'));
// Static uploads directory
app.use('/uploads', express_1.default.static(path_1.default.resolve(process.cwd(), 'uploads')));
// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'SHRINGARIKA (श्रृंगारिका)', timestamp: new Date().toISOString() });
});
app.use('/api/auth', authRoutes_1.default);
app.use('/api/catalog', catalogRoutes_1.default);
app.use('/api/products', productRoutes_1.default);
app.use('/api/cart', cartRoutes_1.default);
app.use('/api/orders', orderRoutes_1.default);
app.use('/api/custom-designs', customDesignRoutes_1.default);
app.use('/api/sellers', sellerRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
app.use('/api/reviews', reviewRoutes_1.default);
app.use('/api/upload', uploadRoutes_1.default);
app.use(errorHandler_1.errorHandler);
async function start() {
    await (0, db_1.connectDatabase)();
    await (0, seedData_1.ensureSeeded)();
    app.listen(env_1.env.port, () => {
        console.log(`Shringarika API server running on http://localhost:${env_1.env.port}`);
    });
}
start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
