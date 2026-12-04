import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Plus,
  Edit3,
  Trash2,
  Upload,
  IndianRupee,
  TrendingUp,
  Store,
  Sparkles,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { Category, CustomDesign, Product, Review, SellerProfile, TryOnAlignment, TryOnLayer } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SacredImage } from '../components/SacredMotifs';

export const SellerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'products' | 'orders' | 'custom' | 'analytics' | 'profile' | 'reviews'>('products');
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomDesign[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Add/Edit Product Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pTitleHi, setPTitleHi] = useState('');
  const [pCategorySlug, setPCategorySlug] = useState('royal-poshak');
  const [pPrice, setPPrice] = useState('1999');
  const [pDiscountPrice, setPDiscountPrice] = useState('1499');
  const [pFabric, setPFabric] = useState('Pure Banarasi Silk');
  const [pColors, setPColors] = useState('Royal Maroon, Antique Gold');
  const [pMaterial, setPMaterial] = useState('Zardozi & Pearls');
  const [pDesc, setPDesc] = useState('');
  const [pImages, setPImages] = useState<string[]>(['/images/poshak-royal-maroon.jpg']);
  const [pStock4, setPStock4] = useState('15');
  const [pStock6, setPStock6] = useState('12');
  const [pOverlayUrl, setPOverlayUrl] = useState('');
  const [pOverlayLayer, setPOverlayLayer] = useState<TryOnLayer>('poshak');
  const [pOverlaySize, setPOverlaySize] = useState('Size 4');
  const [pOverlayX, setPOverlayX] = useState('0');
  const [pOverlayY, setPOverlayY] = useState('0');
  const [pOverlayWidth, setPOverlayWidth] = useState('100');
  const [pOverlayHeight, setPOverlayHeight] = useState('100');
  const [pOverlayAlignments, setPOverlayAlignments] = useState<TryOnAlignment[]>([]);

  // Store Profile Form
  const [sStoreName, setSStoreName] = useState('');
  const [sTagline, setSTagline] = useState('');
  const [sCity, setSCity] = useState('');
  const [sDesc, setSDesc] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, catRes] = await Promise.all([
        apiRequest<any>('/sellers/me/dashboard'),
        apiRequest<{ categories: Category[] }>('/catalog/categories'),
      ]);
      setProfile(dash.profile);
      setProducts(dash.products);
      setOrders(dash.orders);
      setCustomRequests(dash.customRequests);
      setReviews(dash.reviews);
      setAnalytics(dash.analytics);
      setCategories(catRes.categories);

      setSStoreName(dash.profile.storeName || '');
      setSTagline(dash.profile.tagline || '');
      setSCity(dash.profile.city || '');
      setSDesc(dash.profile.description || '');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user?.role === 'seller' || user?.role === 'admin') {
      loadDashboard();
    }
  }, [user, loadDashboard]);

  const handleUploadProductImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiRequest<{ url: string }>('/upload', { method: 'POST', body: formData });
      setPImages((prev) => [res.url, ...prev]);
      showToast('Product image uploaded');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUploadTryOnAsset = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('assetType', 'try-on');
      const res = await apiRequest<{ url: string }>('/upload', { method: 'POST', body: formData });
      setPOverlayUrl(res.url);
      showToast('Try-on overlay uploaded and sent for admin review');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const saveOverlayAlignment = () => {
    if (!pOverlayUrl) {
      showToast('Upload a transparent overlay before saving a size alignment.', 'info');
      return;
    }
    const alignment: TryOnAlignment = {
      sizeLabel: pOverlaySize,
      url: pOverlayUrl,
      x: Number(pOverlayX),
      y: Number(pOverlayY),
      width: Number(pOverlayWidth),
      height: Number(pOverlayHeight),
      rotation: 0,
    };
    setPOverlayAlignments((previous) => [
      ...previous.filter((item) => item.sizeLabel !== pOverlaySize),
      alignment,
    ]);
  };

  const resetProductForm = () => {
    setEditingId(null);
    setPTitle('');
    setPTitleHi('');
    setPPrice('1999');
    setPDiscountPrice('1499');
    setPDesc('');
    setPImages(['/images/poshak-royal-maroon.jpg']);
    setPFabric('Pure Banarasi Silk');
    setPColors('Royal Maroon, Antique Gold');
    setPMaterial('Zardozi & Pearls');
    setPOverlayUrl('');
    setPOverlayLayer('poshak');
    setPOverlaySize('Size 4');
    setPOverlayX('0');
    setPOverlayY('0');
    setPOverlayWidth('100');
    setPOverlayHeight('100');
    setPOverlayAlignments([]);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: pTitle,
      titleHi: pTitleHi,
      categorySlug: pCategorySlug,
      price: Number(pPrice),
      discountPrice: Number(pDiscountPrice),
      fabric: pFabric,
      availableColors: pColors.split(',').map((color) => color.trim()).filter(Boolean),
      color: pColors,
      material: pMaterial,
      description: pDesc,
      images: pImages,
      sizeVariants: [
        { sizeLabel: 'Size 2', measurements: 'Height 3 in', priceAdjustment: -60, stock: Number(pStock4) },
        { sizeLabel: 'Size 4', measurements: 'Height 4.5 in', priceAdjustment: 0, stock: Number(pStock4) },
        { sizeLabel: 'Size 6', measurements: 'Height 6.5 in', priceAdjustment: 160, stock: Number(pStock6) },
      ],
      tryOnAsset: pOverlayUrl
        ? {
            url: pOverlayUrl,
            layer: pOverlayLayer,
            color: pColors.split(',')[0]?.trim(),
            alignments: [
              ...pOverlayAlignments.filter((alignment) => alignment.sizeLabel !== pOverlaySize),
              {
                sizeLabel: pOverlaySize,
                url: pOverlayUrl,
                x: Number(pOverlayX),
                y: Number(pOverlayY),
                width: Number(pOverlayWidth),
                height: Number(pOverlayHeight),
                rotation: 0,
              },
            ],
          }
        : editingId
        ? null
        : undefined,
    };

    try {
      if (editingId) {
        await apiRequest(`/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated successfully');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product added to Shringarika!');
      }
      resetProductForm();
      loadDashboard();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleEditClick = (p: Product) => {
    setEditingId(p._id);
    setPTitle(p.title);
    setPTitleHi(p.titleHi || '');
    setPCategorySlug(p.categorySlug);
    setPPrice(String(p.price));
    setPDiscountPrice(String(p.discountPrice));
    setPFabric(p.fabric);
    setPColors(p.availableColors?.join(', ') || p.color || '');
    setPMaterial(p.material);
    setPDesc(p.description);
    setPImages(p.images);
    setPOverlayUrl(p.tryOnAsset?.url || '');
    setPOverlayLayer(p.tryOnAsset?.layer || 'poshak');
    const alignment = p.tryOnAsset?.alignments?.[0];
    setPOverlaySize(alignment?.sizeLabel || 'Size 4');
    setPOverlayX(String(alignment?.x ?? 0));
    setPOverlayY(String(alignment?.y ?? 0));
    setPOverlayWidth(String(alignment?.width ?? 100));
    setPOverlayHeight(String(alignment?.height ?? 100));
    setPOverlayAlignments(p.tryOnAsset?.alignments || []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted');
      loadDashboard();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (orderId: string, itemStatus: string) => {
    try {
      await apiRequest(`/sellers/me/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ itemStatus }),
      });
      showToast(`Order status updated to ${itemStatus}`);
      loadDashboard();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCustomRequestStatus = async (designId: string, status: string) => {
    try {
      await apiRequest(`/sellers/me/custom-requests/${designId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      showToast(`Custom request marked ${status.replace('_', ' ')}`);
      loadDashboard();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/sellers/me/profile', {
        method: 'PUT',
        body: JSON.stringify({ storeName: sStoreName, tagline: sTagline, city: sCity, description: sDesc }),
      });
      showToast('Atelier profile updated');
      loadDashboard();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRequestPayout = async () => {
    try {
      await apiRequest('/sellers/me/payout-request', {
        method: 'POST',
        body: JSON.stringify({ amount: profile?.payoutBalance }),
      });
      showToast('Payout request submitted!');
      loadDashboard();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
    return (
      <div className="min-h-[65vh] bg-[#F7F0E4] flex flex-col items-center justify-center p-8 text-center">
        <Store className="w-12 h-12 text-[#C49A50] mb-3" />
        <h1 className="font-display text-3xl font-bold text-[#702B38]">Seller Studio Access</h1>
        <p className="text-sm text-[#735847] mt-2 max-w-md">
          Register your Vrindavan or Indian artisan workshop to publish products, fulfill orders, and manage payouts.
        </p>
        <Link to="/become-seller" className="mt-5 px-6 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold">
          Become a Verified Seller
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen bg-[#F7F0E4] p-12 text-center">Loading Seller Studio...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F7F0E4] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <div className="rounded-3xl bg-[#702B38] text-[#F7F0E4] p-6 sm:p-8 border border-[#C49A50]/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#DFC07D] uppercase tracking-wider font-semibold">
              <Store className="w-4 h-4" />
              Artisan Seller Studio • Verification: {profile?.verificationStatus}
            </div>
            <h1 className="font-display text-3xl font-bold mt-1">{profile?.storeName}</h1>
            <p className="text-sm text-[#F7F0E4]/85">{profile?.tagline}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-black/20 px-4 py-3 border border-[#C49A50]/35">
              <p className="text-[11px] text-[#DFC07D]">Total Earnings</p>
              <p className="text-lg font-bold">{formatINR(analytics?.totalEarnings || 0)}</p>
            </div>
            <div className="rounded-2xl bg-black/20 px-4 py-3 border border-[#C49A50]/35">
              <p className="text-[11px] text-[#DFC07D]">Payout Balance</p>
              <p className="text-lg font-bold">{formatINR(analytics?.payoutBalance || 0)}</p>
            </div>
            <div className="rounded-2xl bg-black/20 px-4 py-3 border border-[#C49A50]/35 col-span-2 sm:col-span-1">
              <p className="text-[11px] text-[#DFC07D]">Orders</p>
              <p className="text-lg font-bold">{analytics?.totalOrders || 0}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'orders', label: `Orders (${orders.length})`, icon: CheckCircle2 },
            { id: 'custom', label: `Custom Requests (${customRequests.length})`, icon: Sparkles },
            { id: 'analytics', label: 'Analytics & Payouts', icon: TrendingUp },
            { id: 'profile', label: 'Store Profile', icon: Store },
            { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
          ].map((tItem) => {
            const Icon = tItem.icon;
            return (
              <button
                key={tItem.id}
                onClick={() => setTab(tItem.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition ${
                  tab === tItem.id
                    ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
                    : 'bg-[#FCF8F1] text-[#493326] border-[#C49A50]/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tItem.label}
              </button>
            );
          })}
        </div>

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-5 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-3 h-fit"
            >
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#C49A50]" />
                {editingId ? 'Edit Product' : 'Add New Poshak / Shringar'}
              </h2>
              <input
                required
                placeholder="Product Title (English)"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <input
                placeholder="Hindi Title (Optional)"
                value={pTitleHi}
                onChange={(e) => setPTitleHi(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <select
                value={pCategorySlug}
                onChange={(e) => setPCategorySlug(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="number"
                  placeholder="MRP (₹)"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Selling Price (₹)"
                  value={pDiscountPrice}
                  onChange={(e) => setPDiscountPrice(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Fabric"
                  value={pFabric}
                  onChange={(e) => setPFabric(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
                <input
                  placeholder="Available colours (comma separated)"
                  value={pColors}
                  onChange={(e) => setPColors(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
              </div>
              <div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7F0E4] border border-dashed border-[#702B38] text-xs font-semibold text-[#702B38]">
                  <Upload className="w-4 h-4" /> Upload product image
                  <input type="file" accept="image/*" onChange={handleUploadProductImage} className="hidden" />
                </label>
                {pImages[0] && (
                  <SacredImage src={pImages[0]} alt="" className="ml-3 inline-block w-11 h-11 rounded-lg object-cover border border-[#C49A50]" />
                )}
              </div>

              <div className="rounded-2xl border border-[#C49A50]/40 bg-[#F7F0E4] p-4 space-y-3">
                <div>
                  <p className="text-sm font-bold text-[#702B38]">Optional virtual try-on overlay</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#735847]">
                    Use a transparent PNG or WebP aligned per size to a neutral idol base. The current base already
                    includes shringar, so true try-on stays disabled until a neutral base is installed; submitted
                    overlays still require admin approval.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FCF8F1] border border-dashed border-[#702B38] text-xs font-semibold text-[#702B38]">
                    <Upload className="w-3.5 h-3.5" /> {pOverlayUrl ? 'Replace overlay' : 'Upload transparent overlay'}
                    <input type="file" accept="image/png,image/webp" onChange={handleUploadTryOnAsset} className="hidden" />
                  </label>
                  {pOverlayUrl && (
                    <button
                      type="button"
                      onClick={() => setPOverlayUrl('')}
                      className="px-3 py-2 rounded-xl border border-[#C49A50]/50 text-xs font-semibold text-[#702B38]"
                    >
                      Remove overlay
                    </button>
                  )}
                  {pOverlayUrl && <span className="text-[11px] font-semibold text-[#176B68]">Ready for admin review</span>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <label className="text-[10px] font-semibold text-[#735847]">
                    Body layer
                    <select
                      value={pOverlayLayer}
                      onChange={(e) => setPOverlayLayer(e.target.value as TryOnLayer)}
                      className="mt-1 w-full rounded-lg border border-[#C49A50]/45 bg-[#FCF8F1] px-2 py-2 text-xs"
                    >
                      {['poshak', 'necklace', 'earrings', 'mukut', 'morpankh', 'bansuri', 'mala', 'ornament'].map((layer) => (
                        <option key={layer} value={layer}>{layer}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[10px] font-semibold text-[#735847]">
                    Idol size
                    <select
                      value={pOverlaySize}
                      onChange={(e) => {
                        const nextSize = e.target.value;
                        setPOverlaySize(nextSize);
                        const saved = pOverlayAlignments.find((alignment) => alignment.sizeLabel === nextSize);
                        if (saved) {
                          setPOverlayX(String(saved.x));
                          setPOverlayY(String(saved.y));
                          setPOverlayWidth(String(saved.width));
                          setPOverlayHeight(String(saved.height));
                          if (saved.url) setPOverlayUrl(saved.url);
                        }
                      }}
                      className="mt-1 w-full rounded-lg border border-[#C49A50]/45 bg-[#FCF8F1] px-2 py-2 text-xs"
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((size) => (
                        <option key={size}>Size {size}</option>
                      ))}
                    </select>
                  </label>
                  {[
                    { label: 'X (%)', value: pOverlayX, onChange: setPOverlayX },
                    { label: 'Y (%)', value: pOverlayY, onChange: setPOverlayY },
                    { label: 'Width (%)', value: pOverlayWidth, onChange: setPOverlayWidth },
                    { label: 'Height (%)', value: pOverlayHeight, onChange: setPOverlayHeight },
                  ].map(({ label, value, onChange }) => (
                    <label key={label} className="text-[10px] font-semibold text-[#735847]">
                      {label}
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#C49A50]/45 bg-[#FCF8F1] px-2 py-2 text-xs"
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={saveOverlayAlignment}
                  className="w-full rounded-xl border border-[#176B68]/50 bg-[#FCF8F1] px-3 py-2 text-[11px] font-bold text-[#176B68]"
                >
                  Save alignment for {pOverlaySize}
                </button>
                {pOverlayAlignments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {pOverlayAlignments.map((alignment) => (
                      <span key={alignment.sizeLabel} className="inline-flex items-center gap-1 rounded-full bg-[#176B68]/10 px-2.5 py-1 text-[10px] font-semibold text-[#176B68]">
                        {alignment.sizeLabel}
                        <button
                          type="button"
                          aria-label={`Remove ${alignment.sizeLabel} overlay alignment`}
                          onClick={() => setPOverlayAlignments((previous) => previous.filter((item) => item.sizeLabel !== alignment.sizeLabel))}
                          className="text-[#702B38]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Material / Craft"
                  value={pMaterial}
                  onChange={(e) => setPMaterial(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Size 4 Stock"
                  value={pStock4}
                  onChange={(e) => setPStock4(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
                <input
                  type="number"
                  placeholder="Size 6 Stock"
                  value={pStock6}
                  onChange={(e) => setPStock6(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Detailed description..."
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold"
                >
                  {editingId ? 'Save Changes' : 'Publish Product'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="px-4 py-3 rounded-full border border-[#C49A50] text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div
                  key={p._id}
                  className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-4 flex items-center gap-4"
                >
                  <SacredImage src={p.images[0]} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-[#702B38] truncate">{p.title}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#176B68]/15 text-[#176B68] text-[10px] font-bold uppercase">
                        {p.approvalStatus}
                      </span>
                    </div>
                    <p className="text-xs text-[#735847]">
                      {formatINR(p.discountPrice)} • {p.categorySlug} • Sold: {p.soldCount}
                    </p>
                    {p.tryOnAsset && (
                      <p className="mt-1 text-[10px] font-semibold text-[#176B68]">
                        Try-on overlay: {p.tryOnAsset.approvalStatus}
                      </p>
                    )}
                  </div>
                  <button onClick={() => handleEditClick(p)} className="p-2 text-[#176B68] hover:bg-[#EDE2CF] rounded-lg">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(p._id)}
                    className="p-2 text-[#702B38] hover:bg-[#EDE2CF] rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-10 text-center text-sm text-[#735847]">
                No orders received yet. Published products appear automatically in the marketplace.
              </div>
            ) : (
              orders.map((o) => (
              <div key={o._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-display font-bold text-[#702B38]">{o.orderNumber}</span>
                    <span className="ml-3 text-xs text-[#735847]">
                      Buyer: {o.buyer?.name} ({o.shippingAddress?.city})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#176B68]">Earning: {formatINR(o.sellerTotal)}</span>
                    <select
                      value={o.items[0]?.itemStatus || 'confirmed'}
                      onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/50 text-xs font-semibold"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="crafting">Crafting</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {o.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 bg-[#F7F0E4] p-2.5 rounded-xl text-xs">
                      <SacredImage src={item.image} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />
                      <div>
                        <p className="font-semibold text-[#493326]">{item.title}</p>
                        <p className="text-[#735847]">
                          {item.sizeLabel} × {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              ))
            )}
          </div>
        )}

        {/* CUSTOM DESIGN REQUESTS */}
        {tab === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {customRequests.map((req) => (
              <div key={req._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display font-bold text-[#702B38]">{req.title}</h3>
                    <p className="text-xs text-[#735847]">
                      Devotee: {(req.user as any)?.name} • {req.krishnaType ? `${req.krishnaType} • ` : ''}{req.idolSize}
                    </p>
                  </div>
                  <span className="font-bold text-[#176B68]">{formatINR(req.estimatedPrice)}</span>
                </div>
                <p className="text-xs text-[#493326]">
                  {req.fabric} • {req.embroidery} • {req.poshakStyle}
                </p>
                {req.notes && <p className="text-xs italic text-[#735847]">“{req.notes}”</p>}
                <div className="pt-2 flex items-center justify-between border-t border-[#C49A50]/20">
                  <span className="text-xs font-semibold uppercase text-[#702B38]">
                    Status: {req.status.replace(/_/g, ' ')}
                  </span>
                  <select
                    value={req.status}
                    onChange={(e) => handleCustomRequestStatus(req._id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-xs font-semibold"
                  >
                    <option value="submitted_to_seller">Submitted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ANALYTICS & PAYOUTS */}
        {tab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38]">Monthly Sales Performance</h2>
              {analytics?.monthlyRevenue?.length ? (
                <div className="space-y-3">
                  {analytics.monthlyRevenue.map((m: any) => (
                    <div key={m.month} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{m.month} ({m.orders} orders)</span>
                        <span className="text-[#702B38]">{formatINR(m.revenue)}</span>
                      </div>
                      <div className="h-3 rounded-full bg-[#EDE2CF] overflow-hidden">
                        <div
                          className="h-full bg-[#176B68] rounded-full"
                          style={{ width: `${Math.min(100, (m.revenue / Math.max(analytics.totalEarnings, 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#735847]">Sales analytics populate automatically as orders arrive.</p>
              )}
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-[#C49A50]" /> Earnings &amp; Payouts
              </h2>
              <p className="text-sm text-[#735847]">
                Available for withdrawal: <strong className="text-[#702B38]">{formatINR(profile?.payoutBalance || 0)}</strong>
              </p>
              <button
                onClick={handleRequestPayout}
                disabled={!profile?.payoutBalance}
                className="w-full py-3 rounded-full bg-[#176B68] text-[#F7F0E4] text-sm font-semibold disabled:opacity-50"
              >
                Request Bank Payout
              </button>
              <div className="space-y-2 pt-2">
                {profile?.payoutHistory?.map((ph, idx) => (
                  <div key={idx} className="flex justify-between text-xs bg-[#F7F0E4] p-2.5 rounded-xl">
                    <span>{ph.reference}</span>
                    <span className="font-semibold text-[#176B68]">
                      {formatINR(ph.amount)} ({ph.status})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <form
            onSubmit={handleUpdateProfile}
            className="max-w-2xl rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#702B38]">Edit Atelier Profile</h2>
            <input
              value={sStoreName}
              onChange={(e) => setSStoreName(e.target.value)}
              placeholder="Store Name"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
            />
            <input
              value={sTagline}
              onChange={(e) => setSTagline(e.target.value)}
              placeholder="Tagline"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
            />
            <input
              value={sCity}
              onChange={(e) => setSCity(e.target.value)}
              placeholder="City"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
            />
            <textarea
              rows={3}
              value={sDesc}
              onChange={(e) => setSDesc(e.target.value)}
              placeholder="Description"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
            />
            <button type="submit" className="px-6 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold">
              Save Store Profile
            </button>
          </form>
        )}

        {/* REVIEWS TAB */}
        {tab === 'reviews' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-bold text-[#702B38]">{r.user?.name}</span>
                  <span className="text-[#C49A50] font-semibold">★ {r.rating}/5</span>
                </div>
                <p className="text-xs text-[#176B68] mb-2">{r.product?.title}</p>
                <p className="text-sm text-[#493326]">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

