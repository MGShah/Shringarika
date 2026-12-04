import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Package,
  Heart,
  Ruler,
  Sparkles,
  MessageSquareWarning,
  Trash2,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest, formatINR } from '../services/api';
import { Complaint, CustomDesign, Order, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { SacredImage } from '../components/SacredMotifs';

export const BuyerDashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState<Order[]>([]);
  const [designs, setDesigns] = useState<CustomDesign[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  // New measurement form
  const [mLabel, setMLabel] = useState('');
  const [mSize, setMSize] = useState('Size 4');
  const [mHeight, setMHeight] = useState('4.5');
  const [mChest, setMChest] = useState('3.5');
  const [mWaist, setMWaist] = useState('3.2');
  const [mNotes, setMNotes] = useState('');

  // Complaint form
  const [cOrderId, setCOrderId] = useState('');
  const [cType, setCType] = useState<'complaint' | 'refund'>('complaint');
  const [cSubject, setCSubject] = useState('');
  const [cDesc, setCDesc] = useState('');

  useEffect(() => {
    if (!user) return;
    Promise.all([
      apiRequest<{ orders: Order[] }>('/orders/my'),
      apiRequest<{ designs: CustomDesign[] }>('/custom-designs/my'),
      apiRequest<{ complaints: Complaint[] }>('/reviews/complaints/my'),
    ])
      .then(([o, d, c]) => {
        setOrders(o.orders);
        setDesigns(d.designs);
        setComplaints(c.complaints);
      })
      .catch(() => {});
  }, [user]);

  const handleSaveMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/measurements', {
        method: 'POST',
        body: JSON.stringify({
          label: mLabel,
          idolSize: mSize,
          heightInches: Number(mHeight),
          chestInches: Number(mChest),
          waistInches: Number(mWaist),
          notes: mNotes,
        }),
      });
      await refreshUser();
      setMLabel('');
      setMNotes('');
      showToast('Idol measurement saved!');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteMeasurement = async (id: string) => {
    try {
      await apiRequest(`/auth/measurements/${id}`, { method: 'DELETE' });
      await refreshUser();
      showToast('Measurement removed');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ complaint: Complaint }>('/reviews/complaints', {
        method: 'POST',
        body: JSON.stringify({
          orderId: cOrderId || undefined,
          type: cType,
          subject: cSubject,
          description: cDesc,
        }),
      });
      setComplaints((prev) => [res.complaint, ...prev]);
      setCSubject('');
      setCDesc('');
      showToast('Request submitted to Shringarika Seva Desk');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] bg-[#F7F0E4] flex flex-col items-center justify-center p-8 text-center">
        <h1 className="font-display text-3xl text-[#702B38]">Please Sign In</h1>
        <Link to="/auth" className="mt-4 px-6 py-2.5 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm">
          Go to Login
        </Link>
      </div>
    );
  }

  const wishlistProducts = (user.wishlist || []).filter((w): w is Product => typeof w === 'object');

  return (
    <div className="min-h-screen bg-[#F7F0E4] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="rounded-3xl bg-[#702B38] text-[#F7F0E4] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#C49A50]/60">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#DFC07D]">Devotee Seva Portal</p>
            <h1 className="font-display text-3xl font-bold mt-1">जय श्री कृष्ण, {user.name}</h1>
            <p className="text-sm text-[#F7F0E4]/80">{user.email}</p>
          </div>
          <Link
            to="/design-your-own"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C49A50] text-[#493326] font-semibold text-sm"
          >
            <Sparkles className="w-4 h-4" /> Create Custom Design
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'designs', label: `Custom Designs (${designs.length})`, icon: Sparkles },
            { id: 'measurements', label: `Idol Measurements (${user.savedMeasurements?.length || 0})`, icon: Ruler },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: 'support', label: `Support & Refunds (${complaints.length})`, icon: MessageSquareWarning },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition ${
                  activeTab === tab.id
                    ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
                    : 'bg-[#FCF8F1] text-[#493326] border-[#C49A50]/40 hover:border-[#702B38]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-10 text-center">
                <p className="font-display text-xl text-[#702B38]">No orders placed yet</p>
                <Link to="/shop" className="mt-3 inline-block px-5 py-2 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm">
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C49A50]/20 pb-3">
                    <div>
                      <span className="font-display text-lg font-bold text-[#702B38]">{order.orderNumber}</span>
                      <span className="ml-3 text-xs text-[#735847]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#176B68]/15 text-[#176B68] text-xs font-semibold uppercase">
                        {order.orderStatus}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#C49A50]/20 text-[#493326] text-xs font-semibold uppercase">
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                      <span className="font-bold text-[#702B38] ml-2">{formatINR(order.totalAmount)}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-[#F7F0E4] p-3 rounded-xl">
                        <SacredImage src={item.image} alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#493326] truncate">{item.title}</p>
                          <p className="text-xs text-[#735847]">
                            {item.sizeLabel} × {item.quantity} • {item.sellerName}
                          </p>
                          <p className="text-xs font-semibold text-[#176B68] capitalize mt-0.5">
                            Status: {item.itemStatus}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {order.trackingHistory?.length > 0 && (
                    <div className="pt-3 border-t border-[#C49A50]/20 space-y-1.5">
                      <p className="text-[11px] uppercase tracking-wider font-semibold text-[#735847]">
                        Seva Tracking Timeline
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {order.trackingHistory.map((step, sIdx) => (
                          <span
                            key={sIdx}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F0E4] border border-[#C49A50]/35 text-[11px] text-[#493326]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#176B68]" />
                            <strong className="capitalize">{step.status}:</strong> {step.message}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Custom Designs Tab */}
        {activeTab === 'designs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {designs.length === 0 ? (
              <div className="col-span-full rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-10 text-center space-y-3">
                <p className="font-display text-xl text-[#702B38]">No custom designs saved yet</p>
                <Link
                  to="/design-your-own"
                  className="inline-block px-5 py-2 rounded-full bg-[#176B68] text-[#F7F0E4] text-sm font-semibold"
                >
                  Open Custom Kanha Studio
                </Link>
              </div>
            ) : (
              designs.map((d) => (
              <div key={d._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-[#702B38]">{d.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#176B68] text-[#F7F0E4] text-xs font-semibold capitalize">
                    {d.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-xs text-[#735847]">
                  {d.krishnaType ? `${d.krishnaType} • ` : ''}{d.idolSize} • {d.fabric} • {d.embroidery}
                </p>
                <p className="text-xs text-[#493326]">
                  Jewellery: {d.jewelleryOptions?.join(', ') || 'None'}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-[#C49A50]/20">
                  <span className="font-bold text-[#702B38]">{formatINR(d.estimatedPrice)}</span>
                  <span className="text-xs text-[#735847]">{d.festivalOccasion}</span>
                </div>
              </div>
            ))
            )}
          </div>
        )}

        {/* Idol Measurements Tab */}
        {activeTab === 'measurements' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveMeasurement}
              className="lg:col-span-5 rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-3 h-fit"
            >
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#C49A50]" /> Add Thakur Ji Measurement
              </h2>
              <input
                required
                placeholder="Label (e.g. Home Mandir Kanha)"
                value={mLabel}
                onChange={(e) => setMLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <select
                value={mSize}
                onChange={(e) => setMSize(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              >
                {['Size 0', 'Size 1', 'Size 2', 'Size 3', 'Size 4', 'Size 5', 'Size 6', 'Size 8', 'Size 10', 'Size 12'].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  )
                )}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="Height (in)"
                  value={mHeight}
                  onChange={(e) => setMHeight(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
                <input
                  placeholder="Chest (in)"
                  value={mChest}
                  onChange={(e) => setMChest(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
                <input
                  placeholder="Waist (in)"
                  value={mWaist}
                  onChange={(e) => setMWaist(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
                />
              </div>
              <input
                placeholder="Fit notes (optional)"
                value={mNotes}
                onChange={(e) => setMNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold"
              >
                Save Idol Measurement
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.savedMeasurements?.map((m) => (
                <div key={m._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 flex justify-between">
                  <div>
                    <h3 className="font-display font-bold text-[#702B38]">{m.label}</h3>
                    <p className="text-xs font-semibold text-[#176B68]">{m.idolSize}</p>
                    <p className="text-xs text-[#735847] mt-1">
                      H: {m.heightInches}″ • C: {m.chestInches}″ • W: {m.waistInches}″
                    </p>
                    {m.notes && <p className="text-xs text-[#493326] mt-1">{m.notes}</p>}
                  </div>
                  <button
                    onClick={() => handleDeleteMeasurement(m._id)}
                    aria-label="Delete measurement"
                    className="text-[#702B38] hover:opacity-70 h-fit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === 'wishlist' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistProducts.length === 0 ? (
              <div className="col-span-full rounded-2xl bg-[#FCF8F1] p-10 text-center text-sm text-[#735847]">
                Your wishlist is empty. Tap the heart icon on any poshak or shringar to save it here.
              </div>
            ) : (
              wishlistProducts.map((p) => <ProductCard key={p._id} product={p} />)
            )}
          </div>
        )}

        {/* Support & Refunds Tab */}
        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSubmitComplaint}
              className="lg:col-span-5 rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-3 h-fit"
            >
              <h2 className="font-display text-xl font-bold text-[#702B38]">Raise Support / Refund Ticket</h2>
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value as 'complaint' | 'refund')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              >
                <option value="complaint">Order / Sizing Inquiry</option>
                <option value="refund">Refund Request</option>
              </select>
              <select
                value={cOrderId}
                onChange={(e) => setCOrderId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              >
                <option value="">Select Order (Optional)</option>
                {orders.map((o) => (
                  <option key={o._id} value={o._id}>
                    {o.orderNumber} ({formatINR(o.totalAmount)})
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Subject"
                value={cSubject}
                onChange={(e) => setCSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Describe your request..."
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold"
              >
                Submit to Admin Seva Desk
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {complaints.map((c) => (
                <div key={c._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-[#702B38]">{c.subject}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#176B68]/15 text-[#176B68] text-xs font-semibold uppercase">
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#493326]/85">{c.description}</p>
                  {c.adminNotes && (
                    <p className="text-xs text-[#176B68] pt-1">Admin Note: {c.adminNotes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

