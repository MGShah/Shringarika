import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, ShieldCheck, IndianRupee, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const BecomeSellerPage: React.FC = () => {
  const { user, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [storeName, setStoreName] = useState('');
  const [city, setCity] = useState('Vrindavan');
  const [description, setDescription] = useState('');
  const [specialtiesText, setSpecialtiesText] = useState('Zardozi Poshak, Kundan Mukut');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        phone,
        role: 'seller',
        storeName,
        city,
        description,
        specialties: specialtiesText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      showToast('Atelier registered! Welcome to Shringarika Seller Studio.');
      navigate('/seller');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F0E4] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Benefits */}
        <div className="lg:col-span-6 space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#176B68] text-[#F7F0E4] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#DFC07D]" /> Shringarika Artisan Partner Program
          </span>
          <h1 className="font-display text-4xl font-bold text-[#702B38] leading-tight">
            Share Your Sacred Vrindavan Craft with Devotees Worldwide
          </h1>
          <p className="text-[#493326]/90 leading-relaxed">
            Whether you weave handloom cotton poshaks, embroider royal zardozi, craft silver bansuris, or paint Nathdwara Pichwais — Shringarika gives your workshop a dedicated studio, custom-order tools, and timely payouts.
          </p>

          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-4 flex gap-3.5">
              <Store className="w-6 h-6 text-[#702B38] shrink-0" />
              <div>
                <h3 className="font-semibold text-[#702B38]">Dedicated Storefront &amp; Custom Orders</h3>
                <p className="text-xs text-[#735847] mt-0.5">
                  Receive bespoke Size 0–12 requests directly from devotees with uploaded reference photos.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-4 flex gap-3.5">
              <IndianRupee className="w-6 h-6 text-[#176B68] shrink-0" />
              <div>
                <h3 className="font-semibold text-[#702B38]">Transparent Commission &amp; Analytics</h3>
                <p className="text-xs text-[#735847] mt-0.5">
                  Real-time revenue charts, order tracking, and payout requests right in your Seller Studio.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-4 flex gap-3.5">
              <ShieldCheck className="w-6 h-6 text-[#C49A50] shrink-0" />
              <div>
                <h3 className="font-semibold text-[#702B38]">Verified Heritage Badge</h3>
                <p className="text-xs text-[#735847] mt-0.5">
                  Admin verification builds instant devotee trust for authentic handcrafted goods.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-6 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/50 shadow-sacred p-7 sm:p-8">
          {user?.role === 'seller' ? (
            <div className="text-center py-8 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#702B38]">
                Your Seller Studio is Active
              </h2>
              <p className="text-sm text-[#735847]">Manage products, stock, orders, and payouts.</p>
              <button
                onClick={() => navigate('/seller')}
                className="px-6 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold text-sm"
              >
                Open Seller Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#702B38]">Register Your Atelier</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Your Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
                <input
                  required
                  placeholder="Phone / WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Store / Atelier Name"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
                <input
                  required
                  placeholder="City (e.g. Vrindavan)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
              </div>
              <input
                required
                type="email"
                placeholder="Business Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <input
                required
                type="password"
                minLength={6}
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <input
                placeholder="Specialties (comma-separated)"
                value={specialtiesText}
                onChange={(e) => setSpecialtiesText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Tell devotees about your craftsmanship & heritage..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold text-sm hover:bg-[#521D27] transition"
              >
                {submitting ? 'Submitting Application...' : 'Submit Seller Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

