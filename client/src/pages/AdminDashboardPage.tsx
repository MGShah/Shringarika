import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Store,
  Package,
  ShoppingBag,
  MessageSquareWarning,
  Layers,
  Sparkles,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SacredImage } from '../components/SacredMotifs';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<'sellers' | 'products' | 'orders' | 'users' | 'catalog' | 'complaints'>('sellers');
  const [loading, setLoading] = useState(true);

  // Add category form
  const [catName, setCatName] = useState('');
  const [catNameHi, setCatNameHi] = useState('');
  const [catSlug, setCatSlug] = useState('');

  // Add festival form
  const [festName, setFestName] = useState('');
  const [festNameHi, setFestNameHi] = useState('');
  const [festSlug, setFestSlug] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/admin/overview');
      setData(res);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadOverview();
    }
  }, [user, loadOverview]);

  const updateSeller = async (id: string, payload: Record<string, any>) => {
    try {
      await apiRequest(`/admin/sellers/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Seller updated');
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const updateProductApproval = async (id: string, approvalStatus: string) => {
    try {
      await apiRequest(`/admin/products/${id}/approval`, {
        method: 'PUT',
        body: JSON.stringify({ approvalStatus }),
      });
      showToast(`Product ${approvalStatus}`);
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const updateTryOnApproval = async (id: string, approvalStatus: string) => {
    try {
      await apiRequest(`/admin/products/${id}/try-on-approval`, {
        method: 'PUT',
        body: JSON.stringify({ approvalStatus }),
      });
      showToast(`Try-on asset ${approvalStatus}`);
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const toggleUserStatus = async (id: string, isActive: boolean) => {
    try {
      await apiRequest(`/admin/users/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ isActive }),
      });
      showToast('User status updated');
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/catalog/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: catName,
          nameHi: catNameHi || catName,
          slug: catSlug || catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          image: '/images/poshak-royal-maroon.jpg',
        }),
      });
      setCatName('');
      setCatNameHi('');
      setCatSlug('');
      showToast('Category added');
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/catalog/festivals', {
        method: 'POST',
        body: JSON.stringify({
          name: festName,
          nameHi: festNameHi || festName,
          slug: festSlug || festName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          bannerImage: '/images/festival-janmashtami.jpg',
        }),
      });
      setFestName('');
      setFestNameHi('');
      setFestSlug('');
      showToast('Festival collection added');
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const updateComplaint = async (id: string, status: string, refundAmount = 0) => {
    try {
      await apiRequest(`/admin/complaints/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          refundAmount,
          adminNotes: `Processed by Shringarika Admin (${status})`,
        }),
      });
      showToast(`Ticket marked ${status}`);
      loadOverview();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[65vh] bg-[#F7F0E4] flex flex-col items-center justify-center p-8 text-center">
        <Shield className="w-12 h-12 text-[#702B38] mb-3" />
        <h1 className="font-display text-3xl font-bold text-[#702B38]">Admin Governance Only</h1>
        <p className="text-sm text-[#735847] mt-2">Sign in with an Admin account to manage sellers, products, and payouts.</p>
        <Link to="/auth" className="mt-5 px-6 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  if (loading || !data) {
    return <div className="min-h-screen bg-[#F7F0E4] p-12 text-center">Loading Admin Control Panel...</div>;
  }

  const { stats } = data;

  return (
    <div className="min-h-screen bg-[#F7F0E4] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Top Banner & Database KPIs */}
        <div className="rounded-3xl bg-[#493326] text-[#F7F0E4] p-6 sm:p-8 border border-[#C49A50]/60 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#DFC07D] flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Shringarika Marketplace Governance
              </p>
              <h1 className="font-display text-3xl font-bold mt-1">Admin Control Dashboard</h1>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#176B68] text-[#F7F0E4]">
              Live MongoDB Metrics
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Revenue', val: formatINR(stats.totalRevenue) },
              { label: 'Commission Earned', val: formatINR(stats.totalCommission) },
              { label: 'Orders', val: stats.ordersCount },
              { label: 'Buyers', val: stats.buyersCount },
              { label: 'Sellers (Pending)', val: `${stats.sellersCount} (${stats.pendingSellersCount})` },
              { label: 'Products (Pending)', val: `${stats.productsCount} (${stats.pendingProductsCount})` },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-black/20 border border-[#C49A50]/30 p-3.5">
                <p className="text-[11px] text-[#DFC07D]">{kpi.label}</p>
                <p className="text-lg font-bold mt-0.5">{kpi.val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'sellers', label: `Sellers & Commissions (${data.sellers.length})`, icon: Store },
            { id: 'products', label: `Products (${data.products.length})`, icon: Package },
            { id: 'orders', label: `Orders & Payments (${data.orders.length})`, icon: ShoppingBag },
            { id: 'users', label: `Buyers & Users (${data.users.length})`, icon: Users },
            { id: 'catalog', label: 'Categories & Festivals', icon: Layers },
            { id: 'complaints', label: `Complaints & Refunds (${data.complaints.length})`, icon: MessageSquareWarning },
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

        {/* SELLERS TAB */}
        {tab === 'sellers' && (
          <div className="space-y-3">
            {data.sellers.map((s: any) => (
              <div
                key={s._id}
                className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#702B38]">{s.storeName}</h3>
                  <p className="text-xs text-[#735847]">
                    {s.city} • Owner: {s.user?.name} ({s.user?.email}) • Earnings: {formatINR(s.totalEarnings)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs font-semibold flex items-center gap-1.5">
                    Commission %:
                    <input
                      type="number"
                      defaultValue={s.commissionRate}
                      onBlur={(e) => updateSeller(s._id, { commissionRate: Number(e.target.value) })}
                      className="w-16 px-2 py-1 rounded-lg bg-[#F7F0E4] border border-[#C49A50]/45 text-xs"
                    />
                  </label>
                  <button
                    onClick={() => updateSeller(s._id, { isFeatured: !s.isFeatured })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      s.isFeatured ? 'bg-[#C49A50] text-[#493326] border-[#C49A50]' : 'bg-[#F7F0E4] text-[#735847]'
                    }`}
                  >
                    {s.isFeatured ? 'Featured' : 'Feature'}
                  </button>
                  <select
                    value={s.verificationStatus}
                    onChange={(e) => updateSeller(s._id, { verificationStatus: e.target.value })}
                    className="px-3 py-1.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-xs font-semibold"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="space-y-3">
            {data.products.map((p: any) => (
              <div
                key={p._id}
                className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SacredImage src={p.images?.[0]} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  {p.tryOnAsset && (
                    <div className="h-14 w-14 shrink-0 rounded-xl border border-[#C49A50]/40 bg-white p-1" title={`${p.tryOnAsset.layer} overlay`}>
                      <img src={p.tryOnAsset.url} alt="Try-on overlay" className="h-full w-full object-contain" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-display font-bold text-[#702B38] truncate">{p.title}</p>
                    <p className="text-xs text-[#735847]">
                      {p.seller?.storeName} • {formatINR(p.discountPrice)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <label className="text-[10px] font-semibold text-[#735847]">
                    Product
                    <select
                      value={p.approvalStatus}
                      onChange={(e) => updateProductApproval(p._id, e.target.value)}
                      className="ml-1 px-2 py-1.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-xs font-semibold"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  {p.tryOnAsset && (
                    <label className="text-[10px] font-semibold text-[#735847]">
                      Try-on overlay
                      <select
                        value={p.tryOnAsset.approvalStatus}
                        onChange={(e) => updateTryOnApproval(p._id, e.target.value)}
                        className="ml-1 px-2 py-1.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-xs font-semibold"
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {data.orders.map((o: any) => (
              <div key={o._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-[#702B38]">{o.orderNumber}</p>
                  <p className="text-xs text-[#735847]">
                    Buyer: {o.buyer?.name} • {new Date(o.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-[#176B68]/15 text-[#176B68] uppercase">
                    {o.paymentMethod}: {o.paymentStatus}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#C49A50]/20 text-[#493326] uppercase">
                    {o.orderStatus}
                  </span>
                  <span className="text-base font-bold text-[#702B38]">{formatINR(o.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* USERS TAB */}
        {tab === 'users' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.users.map((u: any) => (
              <div key={u._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#702B38]">{u.name}</p>
                  <p className="text-xs text-[#735847]">
                    {u.email} • <span className="uppercase font-semibold">{u.role}</span>
                  </p>
                </div>
                {u.role !== 'admin' && (
                  <button
                    onClick={() => toggleUserStatus(u._id, !u.isActive)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      u.isActive ? 'bg-[#176B68] text-[#F7F0E4]' : 'bg-[#702B38] text-[#F7F0E4]'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Suspended'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* CATEGORIES & FESTIVALS TAB */}
        {tab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38]">Categories ({data.categories.length})</h2>
              <form onSubmit={handleCreateCategory} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  required
                  placeholder="English Name"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-xs"
                />
                <input
                  placeholder="Hindi Name"
                  value={catNameHi}
                  onChange={(e) => setCatNameHi(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-xs"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-[#702B38] text-[#F7F0E4] text-xs font-semibold">
                  + Add Category
                </button>
              </form>
              <div className="max-h-72 overflow-y-auto space-y-1.5">
                {data.categories.map((c: any) => (
                  <div key={c._id} className="flex justify-between text-xs bg-[#F7F0E4] px-3 py-2 rounded-xl">
                    <span className="font-semibold">{c.name} ({c.nameHi})</span>
                    <span className="text-[#735847]">{c.slug}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C49A50]" /> Festivals ({data.festivals.length})
              </h2>
              <form onSubmit={handleCreateFestival} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  required
                  placeholder="Festival Name"
                  value={festName}
                  onChange={(e) => setFestName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-xs"
                />
                <input
                  placeholder="Hindi Name"
                  value={festNameHi}
                  onChange={(e) => setFestNameHi(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-xs"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-[#176B68] text-[#F7F0E4] text-xs font-semibold">
                  + Add Festival
                </button>
              </form>
              <div className="max-h-72 overflow-y-auto space-y-1.5">
                {data.festivals.map((f: any) => (
                  <div key={f._id} className="flex justify-between text-xs bg-[#F7F0E4] px-3 py-2 rounded-xl">
                    <span className="font-semibold">{f.name} ({f.nameHi})</span>
                    <span className="text-[#735847]">{f.slug}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COMPLAINTS & REFUNDS TAB */}
        {tab === 'complaints' && (
          <div className="space-y-3">
            {data.complaints.map((c: any) => (
              <div key={c._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase font-bold text-[#176B68]">{c.type}</span>
                  <h3 className="font-semibold text-[#702B38]">{c.subject}</h3>
                  <p className="text-xs text-[#493326]/90 mt-1">{c.description}</p>
                  <p className="text-xs text-[#735847] mt-1">
                    User: {c.user?.name} ({c.user?.email}) {c.order ? `• Order ${c.order.orderNumber}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={c.status}
                    onChange={(e) => updateComplaint(c._id, e.target.value, c.order?.totalAmount || 0)}
                    className="px-3 py-1.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-xs font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="investigating">Investigating</option>
                    <option value="resolved">Resolved</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

