import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, Truck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiRequest, formatINR } from '../services/api';
import { SacredImage } from '../components/SacredMotifs';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { items, subtotal, refreshCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses?.[0];
  const [fullName, setFullName] = useState(defaultAddr?.fullName || user?.name || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || user?.phone || '');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [line2, setLine2] = useState(defaultAddr?.line2 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [state, setState] = useState(defaultAddr?.state || '');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [processing, setProcessing] = useState(false);

  const shippingFee = subtotal >= 1499 ? 0 : 79;
  const totalAmount = subtotal + shippingFee;

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-[#F7F0E4] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-3xl font-bold text-[#702B38]">Sign In for Sacred Checkout</h1>
        <p className="text-sm text-[#735847] mt-2">Please sign in to confirm your delivery address and payment.</p>
        <Link to="/auth" className="mt-5 px-7 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold text-sm">
          Sign In
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }

    setProcessing(true);
    try {
      const shippingAddress = { fullName, phone, line1, line2, city, state, pincode };

      if (paymentMethod === 'cod') {
        const res = await apiRequest<{ order: { orderNumber: string } }>('/orders', {
          method: 'POST',
          body: JSON.stringify({ shippingAddress, paymentMethod: 'cod' }),
        });
        await refreshCart();
        showToast(`Order ${res.order.orderNumber} placed with blessings!`);
        navigate('/dashboard');
        return;
      }

      // Razorpay order creation + HMAC verification
      const rp = await apiRequest<{
        mode: 'live' | 'test';
        keyId: string;
        razorpayOrderId: string;
        amount: number;
        testPaymentSimulation?: { razorpayPaymentId: string; razorpaySignature: string };
      }>('/orders/payment/create-order', {
        method: 'POST',
        body: JSON.stringify({ amount: totalAmount }),
      });

      if (rp.mode === 'test' && rp.testPaymentSimulation) {
        const res = await apiRequest<{ order: { orderNumber: string } }>('/orders', {
          method: 'POST',
          body: JSON.stringify({
            shippingAddress,
            paymentMethod: 'razorpay',
            razorpayOrderId: rp.razorpayOrderId,
            razorpayPaymentId: rp.testPaymentSimulation.razorpayPaymentId,
            razorpaySignature: rp.testPaymentSimulation.razorpaySignature,
          }),
        });
        await refreshCart();
        showToast(`Payment verified! Order ${res.order.orderNumber} confirmed.`);
        navigate('/dashboard');
      } else if ((window as any).Razorpay) {
        const rzp = new (window as any).Razorpay({
          key: rp.keyId,
          amount: rp.amount,
          currency: 'INR',
          name: 'SHRINGARIKA (श्रृंगारिका)',
          description: 'Krishna Ji Shringar & Vastra Order',
          order_id: rp.razorpayOrderId,
          handler: async (response: any) => {
            const res = await apiRequest<{ order: { orderNumber: string } }>('/orders', {
              method: 'POST',
              body: JSON.stringify({
                shippingAddress,
                paymentMethod: 'razorpay',
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            await refreshCart();
            showToast(`Payment verified! Order ${res.order.orderNumber} confirmed.`);
            navigate('/dashboard');
          },
        });
        rzp.open();
      } else {
        throw new Error('Razorpay checkout script unavailable');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F0E4] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#702B38] mb-8">
          Sacred Checkout
        </h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Shipping Address */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C49A50]" /> Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
              </div>
              <input
                required
                placeholder="House No, Street, Mandir Landmark"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <input
                placeholder="Colony / Area (Optional)"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
                <input
                  required
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
                <input
                  required
                  placeholder="PIN Code"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#C49A50]" /> Payment Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    paymentMethod === 'razorpay'
                      ? 'bg-[#702B38]/10 border-[#702B38]'
                      : 'bg-[#F7F0E4] border-[#C49A50]/35'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#702B38]">Razorpay (UPI / Cards / Netbanking)</p>
                  <p className="text-xs text-[#735847] mt-1">Instant HMAC-verified payment</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    paymentMethod === 'cod'
                      ? 'bg-[#702B38]/10 border-[#702B38]'
                      : 'bg-[#F7F0E4] border-[#C49A50]/35'
                  }`}
                >
                  <p className="font-semibold text-sm text-[#702B38]">Cash on Delivery (Seva COD)</p>
                  <p className="text-xs text-[#735847] mt-1">Pay upon sacred parcel arrival</p>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/45 p-6 h-fit shadow-sacred space-y-4">
            <h2 className="font-display text-xl font-bold text-[#702B38]">Items ({items.length})</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id} className="flex items-center gap-3 text-sm">
                  <SacredImage src={item.image} alt="" className="w-12 h-12 rounded-lg object-cover border border-[#C49A50]/30 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#493326] truncate">{item.title}</p>
                    <p className="text-xs text-[#735847]">
                      {item.sizeLabel}{item.color ? ` · ${item.color}` : ''} × {item.quantity}
                    </p>
                    {item.customDesignTitle && (
                      <p className="text-[10px] font-semibold text-[#176B68]">
                        Part of “{item.customDesignTitle}”
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-[#702B38]">{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="gold-divider" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-[#176B68] font-semibold">{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#702B38] pt-2">
                <span>Total Payable</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold hover:bg-[#521D27] transition shadow-sacred disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4 text-[#DFC07D]" />
              {processing ? 'Verifying & Confirming...' : `Confirm Order • ${formatINR(totalAmount)}`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-[#735847]">
              <ShieldCheck className="w-4 h-4 text-[#176B68]" /> Encrypted &amp; Verified Order Processing
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

