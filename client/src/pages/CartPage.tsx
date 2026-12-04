import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../services/api';
import { SacredImage } from '../components/SacredMotifs';

export const CartPage: React.FC = () => {
  const { user } = useAuth();
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const shippingFee = subtotal >= 1499 || subtotal === 0 ? 0 : 79;
  const total = subtotal + shippingFee;

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-[#F7F0E4] flex flex-col items-center justify-center px-4 text-center">
        <ShoppingBag className="w-12 h-12 text-[#C49A50] mb-3" />
        <h1 className="font-display text-3xl font-bold text-[#702B38]">Your Seva Cart Awaits</h1>
        <p className="text-sm text-[#735847] mt-2 max-w-md">
          Sign in to view your saved poshaks and proceed to sacred checkout.
        </p>
        <Link
          to="/auth"
          className="mt-5 px-7 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold text-sm"
        >
          Sign In to Continue
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-[#F7F0E4] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#702B38] mb-8">
          Your Shringar Cart ({items.length})
        </h1>

        {items.length === 0 ? (
          <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/35 p-12 text-center space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#C49A50] mx-auto" />
            <h2 className="font-display text-2xl font-bold text-[#702B38]">Your cart is empty</h2>
            <p className="text-sm text-[#735847]">
              Explore our Vrindavan poshak and shringar collections.
            </p>
            <div className="flex justify-center pt-2">
              <Link to="/shop" className="px-6 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold">
                Explore Shop
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm"
                >
                  <SacredImage
                    src={item.image}
                    alt={item.title}
                    className="w-24 h-24 rounded-xl object-cover border border-[#C49A50]/40 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#176B68]">{item.sellerName}</p>
                    <h3 className="font-display text-lg font-bold text-[#702B38] truncate">{item.title}</h3>
                    <p className="text-xs text-[#735847] mt-0.5">
                      Size: {item.sizeLabel}{item.color ? ` · ${item.color}` : ''}
                    </p>
                    {item.customDesignTitle && (
                      <p className="mt-1 text-[10px] font-semibold text-[#176B68]">
                        Part of “{item.customDesignTitle}”
                      </p>
                    )}
                    <p className="text-base font-bold text-[#493326] mt-2">{formatINR(item.unitPrice)}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="inline-flex items-center rounded-full border border-[#C49A50]/50 bg-[#F7F0E4]">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="px-3 py-1.5 font-bold text-[#702B38]"
                      >
                        −
                      </button>
                      <span className="px-2.5 text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="px-3 py-1.5 font-bold text-[#702B38]"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item._id)}
                      aria-label="Remove item"
                      className="p-2 rounded-full text-[#702B38] hover:bg-[#EDE2CF]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/45 p-6 h-fit shadow-sacred space-y-4">
              <h2 className="font-display text-xl font-bold text-[#702B38]">Order Summary</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#735847]">Subtotal</span>
                  <span className="font-semibold">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#735847]">Sacred Packaging &amp; Shipping</span>
                  <span className="font-semibold text-[#176B68]">
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                {subtotal < 1499 && (
                  <p className="text-xs text-[#176B68] bg-[#176B68]/10 px-3 py-2 rounded-xl">
                    Add {formatINR(1499 - subtotal)} more for Free Shipping!
                  </p>
                )}
              </div>
              <div className="gold-divider" />
              <div className="flex justify-between text-lg font-bold text-[#702B38]">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold hover:bg-[#521D27] transition"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4 text-[#DFC07D]" />
              </button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-[#735847]">
                <ShieldCheck className="w-4 h-4 text-[#176B68]" /> Secured by Razorpay &amp; Shringarika
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

