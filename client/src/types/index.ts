export type UserRole = 'buyer' | 'seller' | 'admin';

export interface SavedMeasurement {
  _id: string;
  label: string;
  idolSize: string;
  heightInches?: number;
  chestInches?: number;
  waistInches?: number;
  shoulderInches?: number;
  notes?: string;
}

export interface Address {
  _id?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  language: 'en' | 'hi';
  wishlist: Product[] | string[];
  savedMeasurements: SavedMeasurement[];
  addresses: Address[];
  isActive?: boolean;
}

export interface SellerProfile {
  _id: string;
  user?: string | { _id: string; name: string; email?: string; isActive?: boolean };
  storeName: string;
  slug: string;
  tagline: string;
  description: string;
  city: string;
  address?: string;
  logo: string;
  bannerImage: string;
  specialties: string[];
  verificationStatus: 'pending' | 'approved' | 'rejected';
  commissionRate: number;
  ratingAverage: number;
  ratingCount: number;
  totalSales: number;
  totalEarnings: number;
  payoutBalance: number;
  payoutHistory?: Array<{
    _id?: string;
    amount: number;
    status: string;
    reference: string;
    paidAt: string;
  }>;
  isFeatured: boolean;
}

export interface Category {
  _id: string;
  name: string;
  nameHi: string;
  slug: string;
  description: string;
  descriptionHi: string;
  image: string;
  displayOrder: number;
}

export interface Festival {
  _id: string;
  name: string;
  nameHi: string;
  slug: string;
  subtitle: string;
  description: string;
  descriptionHi: string;
  bannerImage: string;
  themeColor: string;
  accentColor: string;
  seasonOrMonth: string;
}

export interface SizeVariant {
  sizeLabel: string;
  measurements: string;
  priceAdjustment: number;
  stock: number;
}

export type TryOnLayer =
  | 'poshak'
  | 'necklace'
  | 'earrings'
  | 'mukut'
  | 'morpankh'
  | 'bansuri'
  | 'mala'
  | 'ornament';

export interface TryOnAlignment {
  sizeLabel: string;
  url?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface ProductTryOnAsset {
  url: string;
  layer: TryOnLayer;
  color?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  alignments: TryOnAlignment[];
  reviewedAt?: string;
}

export interface Product {
  _id: string;
  seller: SellerProfile | string;
  title: string;
  titleHi: string;
  slug: string;
  description: string;
  descriptionHi: string;
  category: Category | string;
  categorySlug: string;
  festivals: string[];
  images: string[];
  price: number;
  discountPrice: number;
  discountPercent: number;
  fabric: string;
  material: string;
  craftType: string;
  color: string;
  availableColors?: string[];
  sizeVariants: SizeVariant[];
  tryOnAsset?: ProductTryOnAsset;
  compatibleAccessories?: Product[];
  isHandmade: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isCompleteSet: boolean;
  isWholesale: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  ratingAverage: number;
  ratingCount: number;
  soldCount: number;
  deliveryDays: number;
}

export interface CartItem {
  _id: string;
  itemType: 'product' | 'custom_design';
  product?: string;
  customDesign?: string;
  customDesignTitle?: string;
  seller?: string;
  sellerName: string;
  title: string;
  image: string;
  sizeLabel: string;
  color?: string;
  quantity: number;
  unitPrice: number;
}

export interface CustomDesign {
  _id: string;
  user: string | { name: string; email: string; phone?: string };
  seller?: SellerProfile | string;
  title: string;
  krishnaType?: string;
  idolMaterial?: string;
  idolSize: string;
  customMeasurements?: {
    heightInches?: number;
    chestInches?: number;
    waistInches?: number;
    shoulderInches?: number;
  };
  fabric: string;
  primaryColor: string;
  secondaryColor: string;
  ornamentColor?: string;
  pattern: string;
  embroidery: string;
  poshakStyle: string;
  jewelleryOptions: string[];
  bansuriStyle: string;
  pichwaiBackground: string;
  festivalOccasion: string;
  selectedProducts?: Array<{
    product: string | Product;
    sizeLabel: string;
    quantity: number;
    color?: string;
  }>;
  referenceImages: string[];
  notes: string;
  estimatedPrice: number;
  status: 'draft' | 'saved' | 'submitted_to_seller' | 'in_progress' | 'completed';
  sellerQuoteNote?: string;
  createdAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  buyer: string | { name: string; email: string; phone?: string };
  items: Array<{
    _id?: string;
    itemType: string;
    product?: string;
    customDesign?: string;
    customDesignSnapshot?: Record<string, unknown>;
    seller: string;
    sellerName: string;
    title: string;
    image: string;
    sizeLabel: string;
    color?: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    commissionAmount: number;
    sellerEarning: number;
    itemStatus: string;
  }>;
  shippingAddress: Address;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: string;
  orderStatus: string;
  trackingHistory: Array<{
    status: string;
    message: string;
    timestamp: string;
  }>;
  createdAt: string;
}

export interface Review {
  _id: string;
  user: { _id: string; name: string };
  product?: { _id: string; title: string; slug?: string; images?: string[] };
  seller?: { _id: string; storeName: string; city?: string };
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Complaint {
  _id: string;
  user: { _id: string; name: string; email: string } | string;
  order?: { _id: string; orderNumber: string; totalAmount: number };
  type: 'complaint' | 'refund';
  subject: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'refunded';
  adminNotes: string;
  refundAmount: number;
  createdAt: string;
}

