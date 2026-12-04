import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { Product, SellerProfile } from '../types';
import { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { SacredImage } from './SacredMotifs';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { user, toggleWishlist, isWishlisted } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const sellerObj = typeof product.seller === 'object' ? (product.seller as SellerProfile) : null;
  const wishlisted = isWishlisted(product._id);
  const defaultSize =
    product.sizeVariants?.find((v) => v.sizeLabel === 'Size 4')?.sizeLabel ||
    product.sizeVariants?.[0]?.sizeLabel ||
    'Size 4';

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Please sign in to save items to your wishlist', 'info');
      navigate('/auth');
      return;
    }
    try {
      const added = await toggleWishlist(product._id);
      showToast(added ? 'Added to your Seva Wishlist' : 'Removed from Wishlist');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Please sign in to add items to your cart', 'info');
      navigate('/auth');
      return;
    }
    setAdding(true);
    try {
      await addToCart({
        itemType: 'product',
        productId: product._id,
        sizeLabel: defaultSize,
        quantity: 1,
      });
      showToast(`${product.title} (${defaultSize}) added to cart`);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 hover:border-[#C49A50] shadow-sm hover:shadow-sacred transition-all duration-300 overflow-hidden flex flex-col">
      <Link to={`/product/${product.slug}`} className="relative aspect-square overflow-hidden bg-[#EDE2CF]">
        <SacredImage
          src={product.images?.[0]}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discountPercent > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#702B38] text-[#F7F0E4] text-[11px] font-semibold shadow-sm">
              {product.discountPercent}% OFF
            </span>
          )}
          {product.isBestseller && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#C49A50] text-[#493326] text-[11px] font-semibold flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" /> Bestseller
            </span>
          )}
        </div>

        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm border transition ${
            wishlisted
              ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
              : 'bg-[#FCF8F1]/90 text-[#702B38] border-[#C49A50]/45 hover:bg-[#702B38] hover:text-[#F7F0E4]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-[#735847] mb-1.5">
          <span className="truncate font-medium text-[#176B68]">
            {sellerObj?.storeName || 'Vrindavan Atelier'}
          </span>
          <span className="flex items-center gap-0.5 text-[#C49A50] font-semibold shrink-0">
            <Star className="w-3.5 h-3.5 fill-[#C49A50]" />
            {product.ratingAverage?.toFixed(1) || '4.9'}
          </span>
        </div>

        <Link to={`/product/${product.slug}`} className="block mb-1.5">
          <h3 className="font-display text-base font-semibold text-[#493326] group-hover:text-[#702B38] line-clamp-2 leading-snug min-h-[2.6rem]">
            {lang === 'hi' && product.titleHi ? product.titleHi : product.title}
          </h3>
        </Link>

        <p className="text-xs text-[#735847] mb-3 truncate">
          {product.fabric} • {product.sizeVariants?.length || 1} sizes
        </p>

        <div className="mt-auto pt-3 border-t border-[#C49A50]/20 flex items-center justify-between gap-2">
          <div className="flex items-baseline flex-wrap gap-x-1.5">
            <span className="text-lg font-bold text-[#702B38]">{formatINR(product.discountPrice)}</span>
            {product.price > product.discountPrice && (
              <span className="text-xs text-[#735847] line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#702B38] text-[#F7F0E4] text-xs font-semibold hover:bg-[#521D27] transition disabled:opacity-60 shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {adding ? '...' : t('addToCart')}
          </button>
        </div>
      </div>
    </article>
  );
};
