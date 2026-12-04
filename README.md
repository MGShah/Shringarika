# SHRINGARIKA (श्रृंगारिका) — Premium Krishna Ji Multi-Vendor Marketplace

> **“हर श्रृंगार में भक्ति, हर रूप में प्रेम।”**  
> *Devotion in Every Detail.*

A full-stack multi-vendor e-commerce marketplace dedicated to Lord Krishna, Laddu Gopal Ji vastra, mukut, bansuri, pichwai, singhasan, and bespoke shringar crafted by Vrindavan, Mathura, Jaipur, and Nathdwara artisans.

---

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express, TypeScript, Mongoose, JWT, bcryptjs, Multer, Cloudinary (optional with local `/uploads` fallback), Razorpay (with HMAC verification & verified test-mode checkout fallback)
- **Database:** MongoDB / MongoDB Atlas

---

## Quick Start

### 1. Start MongoDB
Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/shringarika`) or set `MONGODB_URI` to your MongoDB Atlas connection string in `server/.env`.

```powershell
# Example local MongoDB startup
mongod --dbpath d:\Shringarika\.data\db --port 27017
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and update secrets (`JWT_SECRET`, `MONGODB_URI`, optional `CLOUDINARY_*`, optional `RAZORPAY_*`).

### 3. Run Backend & Frontend
```powershell
# Start both Backend API (:5000) and React Frontend (:5173) together
npm run dev

# Or run separately in two terminals:
npm run dev:server
npm run dev:client
```

Open `http://localhost:5173`.

---

## Demo Accounts (Seeded Automatically)
| Role  | Email | Password |
|-------|-------|----------|
| **Buyer** | `devotee@shringarika.in` | `Radhe@123` |
| **Seller** | `artisan@shringarika.in` | `Kanha@123` |
| **Admin** | `admin@shringarika.in` | `Vrindavan@123` |

---

## Key Features Implemented
- **Devotional Laddu Gopal Ji Welcome Hero & 12 Homepage Sections**
- **15 Shopping Categories** with individual category routes, multi-faceted filters (Size 0–12, Festival, Seller, Price), and sorting
- **10 Festival Collections** (Janmashtami, Radhashtami, Holi, Diwali, Sharad Purnima, Kartik Month, Govardhan Puja, Annakut, Daily Seva, Winter & Summer)
- **Design Your Own Kanha Studio:** Idol sizes 0–12 + custom measurements, fabric, color, pattern, embroidery, jewellery, bansuri, pichwai, reference image upload, live SVG preview, dynamic backend price estimation, save/add to cart/submit to seller
- **Multi-Vendor Role Dashboards:** Buyer Dashboard, Seller Studio (CRUD products, image upload, orders, custom requests, analytics, payouts), and Admin Control Dashboard (database-driven KPIs, seller/product approval, commissions, categories/festivals, complaints & refunds)
- **Bilingual Support:** English & Hindi (`EN / हिं`) switcher

